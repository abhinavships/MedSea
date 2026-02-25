from pydantic import BaseModel
from typing import Optional, List, Any, Dict

class TextAnalyzeRequest(BaseModel):
    text: str

class MLExtractedEntities(BaseModel):
    symptoms: List[str] = []
    diseases: List[str] = []
    medications: List[str] = []
    recommended_medications: List[str] = []

class RAGGroundingCodes(BaseModel):
    differential_diagnosis: List[Any] = []
    recommended_treatment: List[Any] = []

class ClinicalDocumentation(BaseModel):
    soap_note: Dict[str, Any] = {}

class PatientTranslation(BaseModel):
    summary: str = ""
    recommendations: List[str] = []

class ProcessConsultationResponse(BaseModel):
    transcript: Optional[str] = None
    ml_extracted_entities: MLExtractedEntities
    rag_grounding_codes: RAGGroundingCodes
    clinical_documentation: ClinicalDocumentation
    patient_translation: PatientTranslation