"""Configuration for ML Worker"""
import os
from pathlib import Path
from dataclasses import dataclass, field

@dataclass
class Settings:
    WORKDIR: Path = field(default_factory=lambda: Path(os.getenv("ML_WORKDIR", "./data")))
    CHROMA_DIR: Path = field(default=None)
    ICD_CSV_PATH: Path = field(default=None)
    
    # Model settings
    WHISPER_MODEL: str = os.getenv("WHISPER_MODEL", "tiny")
    EMBEDDING_MODEL: str = "BAAI/bge-small-en-v1.5"
    NER_MODEL: str = "d4data/biomedical-ner-all"
    
    # Performance tuning
    EMBEDDING_BATCH_SIZE: int = 64
    ICD_TOP_K: int = 5
    DRUG_TOP_K: int = 5
    ICD_SCORE_THRESHOLD: float = 0.55
    DRUG_SCORE_THRESHOLD: float = 0.60
    
    # FDA API
    FDA_LIMIT: int = 500
    
    def __post_init__(self):
        self.WORKDIR = Path(self.WORKDIR)
        self.WORKDIR.mkdir(parents=True, exist_ok=True)
        self.CHROMA_DIR = self.WORKDIR / "chroma_db"
        self.ICD_CSV_PATH = self.WORKDIR / "ICD10codes.csv"

settings = Settings()