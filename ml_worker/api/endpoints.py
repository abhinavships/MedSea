"""
Optimized API endpoints with async processing.
Target: < 3 second total response time.
"""
import time
import asyncio
from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from dataclasses import asdict

from core_ml.model_loader import ModelRegistry
from core_ml.audio_engine import AudioEngine
from core_ml.rag_engine import RAGEngine
from core_ml.synthesizer import generate_ai_summary
from core_ml.vitals_extractor import extract_vitals, get_risk_flags

router = APIRouter()

@router.post("/process-consultation")
async def process_consultation(
    audio_file: UploadFile = File(...),
    use_case: str = Form("general_practice"),
    skip_transcription: bool = Form(False),
    transcript_override: Optional[str] = Form(None)
):
    """
    Master endpoint for consultation processing.
    
    Pipeline:
    1. Audio → Transcription (Whisper)
    2. Text → Entity Extraction (BioBERT)
    3. Entities → ICD-10 Codes (ChromaDB)
    4. Diagnosis → Drug Recommendations (ChromaDB)
    5. All → Clinical Documentation
    
    Target: < 3 seconds total
    """
    start_time = time.time()
    timings = {}
    
    # Get preloaded model registry
    registry = ModelRegistry()
    if not registry.is_ready():
        raise HTTPException(500, "Models not loaded. Server still initializing.")
    
    # ─── Step 1: Transcription ────────────────────────────────────
    t0 = time.time()
    
    if skip_transcription and transcript_override:
        transcript = transcript_override
    else:
        audio_bytes = await audio_file.read()
        audio_engine = AudioEngine()
        transcript = await audio_engine.transcribe_bytes(audio_bytes)
    
    timings["transcription_ms"] = round((time.time() - t0) * 1000, 2)
    
    if not transcript.strip():
        transcript = "No speech detected in audio."
    
    # ─── Step 2: Entity Extraction ────────────────────────────────
    t0 = time.time()
    entities = registry.extract_entities(transcript)
    timings["ner_ms"] = round((time.time() - t0) * 1000, 2)
    
    # ─── Step 3: Vital Signs Extraction ───────────────────────────
    t0 = time.time()
    vitals = extract_vitals(transcript)
    vitals_dict = [asdict(v) for v in vitals]
    risk_flags = get_risk_flags(vitals, transcript)
    timings["vitals_ms"] = round((time.time() - t0) * 1000, 2)
    
    # ─── Step 4: RAG - ICD-10 & Drug Retrieval ────────────────────
    t0 = time.time()
    rag = RAGEngine()
    
    # Get differential diagnosis using symptom aggregation
    symptoms = entities.get("symptoms", [])
    if symptoms:
        ddx = rag.get_differential_diagnosis(symptoms, top_k=5)
    else:
        # Fallback: query with full transcript
        ddx = rag.get_icd_codes(transcript[:500], top_k=5)
    
    # Get top diagnosis
    top_diagnosis = ddx[0].description if ddx else "Unknown"
    
    # Get drug recommendations
    medication_plan = rag.get_treatment_plan(
        diagnosis=top_diagnosis,
        symptoms=symptoms,
        top_k=5
    )
    
    timings["rag_ms"] = round((time.time() - t0) * 1000, 2)
    
    # ─── Step 5: Generate Clinical Documentation ──────────────────
    t0 = time.time()
    final_summary = generate_ai_summary(
        transcript=transcript,
        entities=entities,
        diagnosis=top_diagnosis,
        treatment=medication_plan,
        use_case=use_case
    )
    timings["synthesis_ms"] = round((time.time() - t0) * 1000, 2)
    
    # ─── Compile Response ─────────────────────────────────────────
    total_time = round((time.time() - start_time) * 1000, 2)
    
    return {
        "metadata": {
            "processing_time_ms": total_time,
            "timings": timings,
            "active_use_case": use_case,
            "models_ready": True
        },
        "transcript_data": transcript,
        "ml_extracted_entities": entities,
        "vitals": vitals_dict,
        "risk_flags": risk_flags,
        "rag_grounding_codes": {
            "differential_diagnosis": [
                {
                    "code": r.code,
                    "description": r.description,
                    "confidence": r.category,
                    "score": r.score
                }
                for r in ddx
            ],
            "recommended_treatment": [
                {
                    "generic": r.generic,
                    "brand": r.brand,
                    "indications": r.indications,
                    "score": r.score
                }
                for r in medication_plan
            ]
        },
        "clinical_documentation": final_summary["clinical_summary"],
        "patient_translation": final_summary["patient_recovery_plan"]
    }


@router.post("/transcribe")
async def transcribe_only(audio_file: UploadFile = File(...)):
    """Transcription-only endpoint for real-time streaming."""
    start = time.time()
    
    audio_bytes = await audio_file.read()
    audio_engine = AudioEngine()
    transcript = await audio_engine.transcribe_bytes(audio_bytes)
    
    return {
        "transcript": transcript,
        "processing_time_ms": round((time.time() - start) * 1000, 2)
    }


@router.post("/extract-entities")
async def extract_entities_only(text: str = Form(...)):
    """Entity extraction endpoint for testing."""
    start = time.time()
    
    registry = ModelRegistry()
    entities = registry.extract_entities(text)
    
    return {
        "entities": entities,
        "processing_time_ms": round((time.time() - start) * 1000, 2)
    }


@router.get("/indexes/status")
async def index_status():
    """Check ChromaDB index status."""
    registry = ModelRegistry()
    
    return {
        "icd_count": registry.icd_collection.count() if registry.icd_collection else 0,
        "drug_count": registry.drug_collection.count() if registry.drug_collection else 0,
        "models_ready": registry.is_ready()
    }


@router.post("/indexes/build")
async def build_indexes(
    icd_csv_path: str = Form("/app/data/ICD10codes.csv"),
    fda_limit: int = Form(500)
):
    """Build/rebuild ChromaDB indexes."""
    from core_ml.index_builder import IndexBuilder
    
    builder = IndexBuilder()
    await builder.build_all(icd_csv_path=icd_csv_path, fda_limit=fda_limit)
    
    return {
        "status": "success",
        "icd_count": builder.registry.icd_collection.count(),
        "drug_count": builder.registry.drug_collection.count()
    }