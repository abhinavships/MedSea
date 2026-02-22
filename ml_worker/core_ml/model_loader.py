"""
Singleton Model Registry - Load models ONCE, reuse forever.
This is the critical optimization that drops response time from 23s to <3s.
"""
import asyncio
import gc
import psutil
import warnings
from typing import Optional
import numpy as np

warnings.filterwarnings("ignore")

class ModelRegistry:
    """
    Singleton pattern ensures models are loaded exactly once.
    All components share the same model instances.
    """
    _instance: Optional['ModelRegistry'] = None
    _initialized: bool = False
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def __init__(self):
        if ModelRegistry._initialized:
            return
        
        self.whisper_model = None
        self.ner_pipeline = None
        self.embedder = None
        self.chroma_client = None
        self.icd_collection = None
        self.drug_collection = None
        self._ready = False
    
    async def initialize_all(self):
        """Load all models in parallel where possible."""
        if self._ready:
            return
        
        # Run model loading in thread pool to not block event loop
        loop = asyncio.get_event_loop()
        
        # Load models concurrently
        await asyncio.gather(
            loop.run_in_executor(None, self._load_whisper),
            loop.run_in_executor(None, self._load_ner),
            loop.run_in_executor(None, self._load_embedder),
        )
        
        # Load ChromaDB (depends on embedder)
        await loop.run_in_executor(None, self._load_chroma)
        
        self._ready = True
        ModelRegistry._initialized = True
    
    def _load_whisper(self):
        """Load Whisper model for speech-to-text."""
        from core_ml.config import settings
        print(f"📢 Loading Whisper-{settings.WHISPER_MODEL}...")
        
        try:
            # Try faster-whisper first (CTranslate2 optimized)
            from faster_whisper import WhisperModel
            self.whisper_model = WhisperModel(
                settings.WHISPER_MODEL,
                device="cpu",
                compute_type="int8"  # Quantized for speed
            )
            self._whisper_type = "faster"
            print(f"    Whisper loaded (faster-whisper, int8)")
        except ImportError:
            # Fallback to openai-whisper
            import whisper
            self.whisper_model = whisper.load_model(settings.WHISPER_MODEL)
            self._whisper_type = "openai"
            print(f"    Whisper loaded (openai-whisper)")
    
    def _load_ner(self):
        """Load BioBERT NER pipeline."""
        from core_ml.config import settings
        from transformers import pipeline, AutoTokenizer, AutoModelForTokenClassification
        import torch
        
        print(f"🏥 Loading NER model: {settings.NER_MODEL}...")
        
        # Load with optimizations
        tokenizer = AutoTokenizer.from_pretrained(settings.NER_MODEL)
        model = AutoModelForTokenClassification.from_pretrained(settings.NER_MODEL)
        
        # Use torch.compile if available (PyTorch 2.0+)
        if hasattr(torch, 'compile'):
            try:
                model = torch.compile(model, mode="reduce-overhead")
            except Exception:
                pass
        
        self.ner_pipeline = pipeline(
            "ner",
            model=model,
            tokenizer=tokenizer,
            aggregation_strategy="simple",
            device=-1  # CPU
        )
        print(f"    NER pipeline ready")
    
    def _load_embedder(self):
        """Load sentence transformer for embeddings."""
        from core_ml.config import settings
        from sentence_transformers import SentenceTransformer
        
        print(f"🔢 Loading embedder: {settings.EMBEDDING_MODEL}...")
        self.embedder = SentenceTransformer(settings.EMBEDDING_MODEL)
        print(f"    Embedder ready")
    
    def _load_chroma(self):
        """Initialize ChromaDB with persistent storage."""
        from core_ml.config import settings
        import chromadb
        
        print(f"📚 Initializing ChromaDB...")
        self.chroma_client = chromadb.PersistentClient(
            path=str(settings.CHROMA_DIR)
        )
        
        # Get or create collections
        self.icd_collection = self.chroma_client.get_or_create_collection(
            name="icd10_v2",
            metadata={"hnsw:space": "cosine"}
        )
        
        self.drug_collection = self.chroma_client.get_or_create_collection(
            name="drug_v2",
            metadata={"hnsw:space": "cosine"}
        )
        
        print(f"    ChromaDB ready (ICD: {self.icd_collection.count()}, Drugs: {self.drug_collection.count()})")
    
    def is_ready(self) -> bool:
        return self._ready
    
    def get_memory_usage(self) -> str:
        """Get current memory usage in MB."""
        process = psutil.Process()
        mb = process.memory_info().rss / 1024 / 1024
        return f"{mb:.1f} MB"
    
    def cleanup(self):
        """Release model memory."""
        self.whisper_model = None
        self.ner_pipeline = None
        self.embedder = None
        gc.collect()
    
    # ─── Inference Methods ─────────────────────────────────────────
    
    def transcribe(self, audio_path: str) -> str:
        """Transcribe audio file to text."""
        if self._whisper_type == "faster":
            segments, _ = self.whisper_model.transcribe(
                audio_path,
                beam_size=1,  # Greedy for speed
                vad_filter=True  # Skip silence
            )
            return " ".join(seg.text for seg in segments).strip()
        else:
            result = self.whisper_model.transcribe(audio_path, fp16=False)
            return result["text"].strip()
    
    def extract_entities(self, text: str) -> dict:
        """Extract clinical entities from text."""
        raw_entities = self.ner_pipeline(text)
        
        structured = {
            "symptoms": [],
            "diseases": [],
            "medications": [],
            "vitals": [],
            "procedures": []
        }
        
        label_map = {
            'Sign_symptom': 'symptoms',
            'Symptom': 'symptoms',
            'Disease_disorder': 'diseases',
            'Diagnosis': 'diseases',
            'Medication': 'medications',
            'Chemical': 'medications',
            'Diagnostic_procedure': 'procedures',
            'Lab_value': 'vitals'
        }
        
        for entity in raw_entities:
            label = entity.get('entity_group', '')
            word = entity.get('word', '').strip()
            score = entity.get('score', 0)
            
            if label in label_map and word and score > 0.5:
                category = label_map[label]
                if word not in structured[category]:
                    structured[category].append(word)
        
        return structured
    
    def encode(self, texts: list, is_query: bool = False) -> np.ndarray:
        """Encode texts to embeddings."""
        if is_query and len(texts) == 1:
            # BGE query prefix for better retrieval
            texts = [f"Represent this sentence for searching relevant passages: {texts[0]}"]
        
        return self.embedder.encode(
            texts,
            batch_size=64,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False
        )