"""
Regex-based vital signs extraction.
Fast and deterministic.
"""
import re
from dataclasses import dataclass
from typing import List

@dataclass
class Vital:
    name: str
    value: str
    unit: str = ""
    flag: str = "normal"

VITAL_PATTERNS = {
    "temperature": [
        r"temp(?:erature)?\s*[:\-]?\s*(\d{2,3}(?:\.\d)?)\s*°?\s*[fFcC]?",
        r"(\d{2,3}(?:\.\d)?)\s*°\s*[fFcC]",
    ],
    "blood_pressure": [
        r"(?:bp|blood\s*pressure)\s*[:\-]?\s*(\d{2,3}/\d{2,3})",
        r"(\d{2,3})\s*/\s*(\d{2,3})\s*mm\s*hg",
    ],
    "pulse": [
        r"(?:pulse|pr|hr|heart\s*rate)\s*[:\-]?\s*(\d{2,3})\s*(?:bpm|/min)?",
        r"(\d{2,3})\s*bpm",
    ],
    "spo2": [
        r"(?:spo2|o2\s*sat(?:uration)?|oxygen)\s*[:\-]?\s*(\d{2,3})\s*%?",
    ],
    "respiratory_rate": [
        r"(?:rr|resp(?:iratory)?\s*rate)\s*[:\-]?\s*(\d{1,2})\s*(?:/min)?",
    ],
    "blood_sugar": [
        r"(?:rbs|fbs|blood\s*sugar|glucose)\s*[:\-]?\s*(\d{2,3})\s*(?:mg/dl)?",
    ],
}

VITAL_RANGES = {
    "temperature": {"low": 36.0, "high": 37.5, "critical_high": 40.0, "unit": "°F"},
    "pulse": {"low": 60, "high": 100, "critical_high": 140, "unit": "bpm"},
    "spo2": {"low": 94, "high": 100, "critical_low": 90, "unit": "%"},
    "respiratory_rate": {"low": 12, "high": 20, "critical_high": 30, "unit": "/min"},
    "blood_sugar": {"low": 70, "high": 140, "critical_high": 400, "unit": "mg/dL"},
}

def _get_flag(name: str, value: float) -> str:
    """Determine if vital is normal, high, low, or critical."""
    ranges = VITAL_RANGES.get(name, {})
    if not ranges:
        return "normal"
    
    if value >= ranges.get("critical_high", float('inf')):
        return "critical"
    if value <= ranges.get("critical_low", float('-inf')):
        return "critical"
    if value > ranges.get("high", float('inf')):
        return "high"
    if value < ranges.get("low", float('-inf')):
        return "low"
    return "normal"

def extract_vitals(text: str) -> List[Vital]:
    """Extract vital signs from clinical text."""
    text_lower = text.lower()
    vitals = []
    
    # Check for afebrile
    if "afebrile" in text_lower:
        vitals.append(Vital("temperature", "Afebrile", "°F", "normal"))
    
    for name, patterns in VITAL_PATTERNS.items():
        if name == "temperature" and "afebrile" in text_lower:
            continue
        
        for pattern in patterns:
            match = re.search(pattern, text_lower)
            if match:
                raw_value = match.group(1)
                unit = VITAL_RANGES.get(name, {}).get("unit", "")
                
                try:
                    if name == "blood_pressure":
                        # BP is special: systolic/diastolic
                        flag = "normal"
                        parts = raw_value.split("/")
                        if len(parts) == 2:
                            systolic = float(parts[0])
                            if systolic > 140:
                                flag = "high"
                            elif systolic > 180:
                                flag = "critical"
                    else:
                        flag = _get_flag(name, float(raw_value))
                except ValueError:
                    flag = "normal"
                
                vitals.append(Vital(name, raw_value, unit, flag))
                break
    
    return vitals

def get_risk_flags(vitals: List[Vital], transcript: str) -> List[str]:
    """Generate clinical risk flags."""
    flags = []
    text_lower = transcript.lower()
    
    # Vital-based flags
    for v in vitals:
        if v.flag == "critical":
            flags.append(f" CRITICAL: {v.name.replace('_', ' ').title()} = {v.value} {v.unit}")
        elif v.flag in ("high", "low"):
            flags.append(f"Abnormal: {v.name.replace('_', ' ').title()} = {v.value} {v.unit} ({v.flag})")
    
    # Keyword-based flags
    risk_keywords = {
        "chest pain": " URGENT: Chest pain - rule out ACS/MI",
        "shortness of breath": "Monitor SpO2, consider O2 therapy",
        "seizure": " URGENT: Seizure - neurological emergency",
        "stroke": " URGENT: Stroke protocol - time is critical",
        "unconscious": " CRITICAL: Loss of consciousness",
    }
    
    for keyword, message in risk_keywords.items():
        if keyword in text_lower:
            flags.append(message)
    
    return list(dict.fromkeys(flags))  # Remove duplicates