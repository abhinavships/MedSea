import tempfile
import os
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from api.schemas import TextAnalyzeRequest, ProcessConsultationResponse

from core_ml.audio import transcribe_audio
from core_ml.reasoning import get_engine, build_emr_report
from core_ml.ner import extract_patient_info, extract_vitals, extract_duration, extract_clinical_entities

router = APIRouter()

def _format_for_nodejs(report: dict, entities: dict, reasoning_data: dict, transcript: str) -> dict:
    """
    Transforms our internal SOAP report into the exact schema 
    expected by the Node.js updateMedicalRecordWithMLResults function.
    """

    clinical_terms = reasoning_data.get("clinical_terms", [])
    
    matched_symptoms = []
    ranked_diseases = reasoning_data.get("ranked_diseases", [])
    for disease in ranked_diseases[:3]:
        for sym in disease.get("matched_symptoms", []):
            if isinstance(sym, dict):
                matched_symptoms.append(sym.get("symptom", ""))
            elif isinstance(sym, str):
                matched_symptoms.append(sym)
    
    raw_symptoms = [d["text"] for d in entities.get("diseases", [])]
    
    all_symptoms = list(dict.fromkeys(clinical_terms + matched_symptoms + raw_symptoms))
    all_symptoms = [s for s in all_symptoms if s and len(s) > 2]
    
    predicted_diseases = [d["disease_name"] for d in ranked_diseases]
    
    extracted_chemicals = [c["text"] for c in entities.get("chemicals", [])]
    
    treatment_meds = []
    for tx in reasoning_data.get("treatment_plan", []):
        for drug in tx.get("fda_drugs", []):
            if drug.get("generic"):
                treatment_meds.append(drug["generic"])
            elif drug.get("brand"):
                treatment_meds.append(drug["brand"])

    return {
        "transcript": transcript,
        "ml_extracted_entities": {
            "symptoms": all_symptoms,
            "diseases": predicted_diseases,
            "medications": extracted_chemicals,
            "recommended_medications": treatment_meds
        },
        "rag_grounding_codes": {
            "differential_diagnosis": report["assessment"].get("all_icd10_codes", []),
            "recommended_treatment": report["plan"].get("medications", [])
        },
        "clinical_documentation": {
            "soap_note": report
        },
        "patient_translation": {
            "summary": report.get("patient_summary", "No summary available."),
            "recommendations": _extract_recommendations(report)
        }
    }


def _extract_recommendations(report: dict) -> list:
    """Extract patient-friendly recommendations from the report."""
    recommendations = []
    
    for inv in report.get("plan", {}).get("investigations", [])[:5]:
        recommendations.append(f"Get {inv.get('test', 'recommended test')}")
    
    follow_up = report.get("plan", {}).get("follow_up", {})
    if follow_up:
        recommendations.append(f"Follow up in {follow_up.get('timeframe', '1-2 weeks')}")
    
    for ref in report.get("plan", {}).get("referrals", []):
        recommendations.append(f"See {ref.get('department', 'specialist')}")
    
    return recommendations


@router.post(
    "/process-consultation", 
    response_model=ProcessConsultationResponse, 
    summary="Node.js Gateway Integration Endpoint"
)
def process_consultation_endpoint(
    audio_file: UploadFile = File(...),
    use_case: str = Form(default="general_practice")
):
    """
    Main endpoint called by Node.js. 
    Takes a .webm/.wav file, transcribes it, runs reasoning, and returns standard payload.
    """
    allowed_exts = ('.wav', '.mp3', '.m4a', '.webm', '.ogg', '.mp4')
    if not audio_file.filename.lower().endswith(allowed_exts) and audio_file.filename != "audio.webm":
        raise HTTPException(status_code=400, detail=f"Invalid file type. Allowed: {allowed_exts}")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as tmp:
        tmp.write(audio_file.file.read())
        tmp_path = tmp.name

    try:
        transcript_text = transcribe_audio(tmp_path)
        
        engine = get_engine()
        if not engine:
            raise HTTPException(status_code=503, detail="Reasoning engine not initialized.")

        patient = extract_patient_info(transcript_text)
        vitals = extract_vitals(transcript_text)
        duration = extract_duration(transcript_text)
        entities = extract_clinical_entities(transcript_text)

        reasoning_data = engine.reason(entities, vitals, patient, duration)
        report = build_emr_report(patient, vitals, duration, reasoning_data, transcript_text)

        formatted_response = _format_for_nodejs(report, entities, reasoning_data, transcript_text)
        
        return formatted_response

    except Exception as e:
        print(f"ML Processing Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
        
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


@router.post("/transcribe", summary="Test: Transcribe Audio Only")
def transcribe_endpoint(audio_file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
        tmp.write(audio_file.file.read())
        tmp_path = tmp.name
    try:
        text = transcribe_audio(tmp_path)
    finally:
        os.remove(tmp_path)
    return {"text": text}


@router.post("/analyze/text", response_model=ProcessConsultationResponse, summary="Test: Analyze Text Only")
def analyze_text_endpoint(req: TextAnalyzeRequest):
    engine = get_engine()
    if not engine:
        raise HTTPException(status_code=503, detail="Reasoning engine not initialized.")

    transcript = req.text
    
    patient = extract_patient_info(transcript)
    vitals = extract_vitals(transcript)
    duration = extract_duration(transcript)
    entities = extract_clinical_entities(transcript)

    reasoning_data = engine.reason(entities, vitals, patient, duration)
    report = build_emr_report(patient, vitals, duration, reasoning_data, transcript)
    
    return _format_for_nodejs(report, entities, reasoning_data, transcript)