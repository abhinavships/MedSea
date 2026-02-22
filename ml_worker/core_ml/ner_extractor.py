"""
Optimized NER extraction using preloaded BioBERT.
"""
from core_ml.model_loader import ModelRegistry

def extract_clinical_entities(text: str) -> dict:
    """
    Extract clinical entities from text using preloaded NER model.
    Returns structured data with symptoms, diseases, medications, etc.
    """
    registry = ModelRegistry()
    return registry.extract_entities(text)