"""
Clinical documentation synthesizer.
Generates SOAP notes and patient summaries using templates.
No LLM required - deterministic output.
"""
from datetime import datetime
from typing import List, Dict, Any
from dataclasses import dataclass, asdict

@dataclass
class ClinicalSummary:
    soap_note: Dict[str, str]
    icd_codes: List[Dict]
    medications: List[Dict]
    risk_flags: List[str]
    
@dataclass
class PatientPlan:
    summary: str
    next_steps: List[str]
    warnings: List[str]

def generate_soap_note(
    transcript: str,
    entities: dict,
    vitals: List[dict] = None
) -> Dict[str, str]:
    """Generate structured SOAP note."""
    
    symptoms = entities.get("symptoms", [])
    diseases = entities.get("diseases", [])
    medications = entities.get("medications", [])
    
    subjective = f"Patient presents with: {', '.join(symptoms) if symptoms else 'symptoms as described'}."
    if transcript:
        # Extract chief complaint from first sentence
        first_sentence = transcript.split('.')[0].strip()
        if len(first_sentence) < 200:
            subjective = first_sentence + ". " + subjective
    
    objective = "Vital signs: "
    if vitals:
        vital_strs = [f"{v.get('name', '')}: {v.get('value', '')} {v.get('unit', '')}" for v in vitals]
        objective += ", ".join(vital_strs) if vital_strs else "Not recorded"
    else:
        objective += "Not recorded"
    
    if medications:
        objective += f"\nCurrent medications: {', '.join(medications)}"
    
    assessment = "Clinical assessment:\n"
    if diseases:
        assessment += f"- Identified conditions: {', '.join(diseases)}\n"
    if symptoms:
        assessment += f"- Presenting symptoms: {', '.join(symptoms)}\n"
    
    plan = "Plan:\n"
    plan += "- Review diagnostic findings\n"
    plan += "- Consider recommended medications\n"
    plan += "- Follow-up as indicated"
    
    return {
        "subjective": subjective,
        "objective": objective,
        "assessment": assessment.strip(),
        "plan": plan
    }

def generate_patient_summary(
    entities: dict,
    icd_results: List[Any],
    drug_results: List[Any],
    vitals: List[dict] = None
) -> str:
    """Generate patient-friendly summary."""
    
    lines = ["📋 Your Visit Summary", "=" * 40, ""]
    
    # Conditions found
    if icd_results:
        lines.append("🔍 What we found:")
        for icd in icd_results[:3]:
            desc = getattr(icd, 'description', str(icd))
            lines.append(f"   • {desc}")
        lines.append("")
    
    # Medications
    if drug_results:
        lines.append(" Recommended medications (your doctor will confirm):")
        for drug in drug_results[:3]:
            name = getattr(drug, 'generic', '') or getattr(drug, 'brand', str(drug))
            lines.append(f"   • {name}")
        lines.append("")
    
    # Vitals summary
    if vitals:
        abnormal = [v for v in vitals if v.get('flag') in ('high', 'low', 'critical')]
        if abnormal:
            lines.append("Please note these vital signs:")
            for v in abnormal:
                lines.append(f"   • {v.get('name', '')}: {v.get('value', '')} ({v.get('flag', '')})")
            lines.append("")
    
    lines.append("📝 Next steps:")
    lines.append("   • Review this summary with your doctor")
    lines.append("   • Follow any prescribed treatments")
    lines.append("   • Schedule follow-up if needed")
    lines.append("")
    lines.append("This is an AI-generated summary. Always consult your physician.")
    
    return "\n".join(lines)

def generate_ai_summary(
    transcript: str,
    entities: dict,
    diagnosis: str,
    treatment: List[Any],
    use_case: str = "general_practice"
) -> dict:
    """
    Generate complete clinical documentation.
    Returns both clinical (SOAP) and patient-friendly summaries.
    """
    
    # Generate SOAP note
    soap = generate_soap_note(transcript, entities)
    
    # Add diagnosis to assessment
    if diagnosis and diagnosis != "Unknown":
        soap["assessment"] += f"\n- Primary diagnosis: {diagnosis}"
    
    # Add treatment to plan
    if treatment:
        soap["plan"] += "\n\nRecommended medications:"
        for drug in treatment[:5]:
            name = getattr(drug, 'generic', '') or getattr(drug, 'brand', str(drug))
            soap["plan"] += f"\n- {name}"
    
    # Generate patient summary
    patient_summary = generate_patient_summary(
        entities,
        [],  # ICD results passed separately
        treatment
    )
    
    return {
        "clinical_summary": soap,
        "patient_recovery_plan": patient_summary
    }