import spacy
import re
import warnings

warnings.filterwarnings("ignore")

# Global variable to hold the scispaCy model in memory
nlp_ner = None

def init_ner():
    """
    Initializes the scispaCy BC5CDR clinical NER model.
    This should be called exactly once during the FastAPI lifespan startup.
    Extracts DISEASES and CHEMICALS.
    """
    global nlp_ner
    if nlp_ner is None:
        print("Loading scispaCy clinical NER model...")
        nlp_ner = spacy.load("en_ner_bc5cdr_md")
        print(f"✅ NER model loaded | Labels: {nlp_ner.pipe_labels.get('ner', [])}")


# ─────────────────────────────────────────────────────────────
# Vital Signs Extraction (Regex)
# ─────────────────────────────────────────────────────────────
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
        r"(?:pulse|pr|hr|heart\s*rate)\s*[:\-]?\s*(\d{2,3})\s*(?:bpm)?",
        r"(\d{2,3})\s*bpm",
    ],
    "spo2": [
        r"(?:spo2|o2\s*sat(?:uration)?|oxygen)\s*[:\-]?\s*(\d{2,3})\s*%?",
        r"(\d{2,3})\s*%\s*(?:spo2|o2|sat)",
    ],
    "respiratory_rate": [
        r"(?:rr|resp(?:iratory)?\s*rate)\s*[:\-]?\s*(\d{1,2})\s*(?:/min)?",
        r"(\d{1,2})\s*breaths?/min",
    ],
    "blood_sugar": [
        r"(?:rbs|fbs|blood\s*sugar|glucose|hba1c)\s*[:\-]?\s*(\d{2,3}(?:\.\d)?)",
    ],
    "weight": [r"(?:weight|wt)\s*[:\-]?\s*(\d{2,3}(?:\.\d)?)\s*(?:kg)?"],
    "height": [r"(?:height|ht)\s*[:\-]?\s*(\d{2,3}(?:\.\d)?)\s*(?:cm)?"],
}

VITAL_RANGES = {
    "temperature":      {"low": 36.0,  "high": 37.5,  "crit_high": 40.0, "unit": "°F"},
    "pulse":            {"low": 60,    "high": 100,   "crit_high": 140,  "unit": "bpm"},
    "spo2":             {"low": 94,    "high": 100,   "crit_low": 90,    "unit": "%"},
    "respiratory_rate": {"low": 12,    "high": 20,    "crit_high": 30,   "unit": "/min"},
    "blood_sugar":      {"low": 70,    "high": 140,   "crit_high": 400,  "unit": "mg/dL"},
}

def _flag_vital(key: str, val: str) -> str:
    r = VITAL_RANGES.get(key, {})
    if not r: return "normal"
    try:
        v = float(val.split("/")[0])  # handle BP
    except Exception:
        return "normal"
    
    if v >= r.get("crit_high", 1e9): return "CRITICAL-HIGH"
    if v <= r.get("crit_low",  -1e9): return "CRITICAL-LOW"
    if v > r.get("high", 1e9):  return "HIGH"
    if v < r.get("low",  -1e9): return "LOW"
    return "NORMAL"

def _interpret_flag(flag: str, name: str) -> str:
    interpretations = {
        "NORMAL":        "Within acceptable clinical range",
        "HIGH":          f"{name} is elevated — requires monitoring",
        "LOW":           f"{name} is below normal — investigate cause",
        "CRITICAL-HIGH": f"⚠️ CRITICAL: {name} dangerously high — immediate action needed",
        "CRITICAL-LOW":  f"⚠️ CRITICAL: {name} dangerously low — immediate action needed",
    }
    return interpretations.get(flag, "")

def extract_vitals(text: str) -> list:
    tl = text.lower()
    results = []
    seen = set()

    if "afebrile" in tl:
        results.append({
            "name": "temperature", "value": "Afebrile",
            "unit": "", "flag": "NORMAL",
            "interpretation": "No fever — temperature within normal limits"
        })
        seen.add("temperature")

    for name, patterns in VITAL_PATTERNS.items():
        if name in seen:
            continue
        for pat in patterns:
            m = re.search(pat, tl)
            if not m:
                continue
            val = m.group(1)
            unit = VITAL_RANGES.get(name, {}).get("unit", "")
            flag = _flag_vital(name, val)
            results.append({
                "name": name,
                "value": val,
                "unit": unit,
                "flag": flag,
                "interpretation": _interpret_flag(flag, name.replace("_", " ").title())
            })
            seen.add(name)
            break

    return results

# ─────────────────────────────────────────────────────────────
# Patient Demographics Extraction
# ─────────────────────────────────────────────────────────────
def extract_patient_info(text: str) -> dict:
    info = {}

    # Name extraction
    for pat in [
        r"patient\s+(?:is\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)",
        r"(?:Mr|Mrs|Ms|Dr)\.\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)",
        r"^([A-Z][a-z]+\s+[A-Z][a-z]+)",
    ]:
        m = re.search(pat, text)
        if m:
            info["name"] = m.group(1).strip()
            break
    info.setdefault("name", "Unknown Patient")

    # Age extraction
    for pat in [
        r"(\d{1,3})\s*(?:year|yr)[s\-\s]*old",
        r"age[d]?\s*[:\-]?\s*(\d{1,3})",
        r"(\d{1,3})\s*(?:M|F)\b",
    ]:
        m = re.search(pat, text, re.IGNORECASE)
        if m:
            info["age"] = int(m.group(1))
            break

    # Gender extraction
    tl = text.lower()
    if re.search(r"\b(male|\bman\b|\bhe\b|\bhis\b|mr\.?|\bm\b)\b", tl):
        info["gender"] = "Male"
    elif re.search(r"\b(female|\bwoman\b|\bshe\b|\bher\b|mrs?\.?|\bf\b)\b", tl):
        info["gender"] = "Female"

    return info

# ─────────────────────────────────────────────────────────────
# Duration Extraction
# ─────────────────────────────────────────────────────────────
def extract_duration(text: str) -> dict:
    """Extract symptom duration — affects differential weighting."""
    patterns = [
        (r"(?:for|since|past)\s+(?:the\s+)?(\d+)\s*(day|week|month|year)s?", 1, 2),
        (r"(\d+)\s*(day|week|month|year)s?\s*(?:ago|duration|history)", 1, 2),
        (r"(\d+)\s*-\s*(day|week|month|year)", 1, 2),
    ]
    unit_days = {"day": 1, "week": 7, "month": 30, "year": 365}
    for pat, gi, gu in patterns:
        m = re.search(pat, text.lower())
        if m:
            qty  = int(m.group(gi))
            unit = m.group(gu)
            days = qty * unit_days.get(unit, 1)
            return {
                "raw":  f"{qty} {unit}{'s' if qty>1 else ''}",
                "days": days,
                "acute": days <= 14,
                "subacute": 14 < days <= 90,
                "chronic": days > 90,
            }
    return {"raw": "not specified", "days": None, "acute": None, "subacute": None, "chronic": None}

# ─────────────────────────────────────────────────────────────
# Clinical Entity Extraction (scispaCy)
# ─────────────────────────────────────────────────────────────
def extract_clinical_entities(text: str) -> dict:
    """
    Uses scispaCy BC5CDR model to extract:
    - DISEASE: any disease, disorder, syndrome, condition, symptom
    - CHEMICAL: drugs, chemicals
    
    Returns cleaned, deduplicated entities.
    """
    global nlp_ner
    if nlp_ner is None:
        raise RuntimeError("NER model is not initialized. Ensure init_ner() ran on startup.")
        
    doc = nlp_ner(text)

    diseases  = []
    chemicals = []
    seen_d, seen_c = set(), set()

    for ent in doc.ents:
        clean = ent.text.strip().lower()
        # Remove very short fragments and pure numbers
        if len(clean) < 3 or clean.isdigit():
            continue

        if ent.label_ == "DISEASE" and clean not in seen_d:
            diseases.append({
                "text":       ent.text.strip(),
                "normalized": clean,
                "start":      ent.start_char,
                "end":        ent.end_char,
            })
            seen_d.add(clean)

        elif ent.label_ == "CHEMICAL" and clean not in seen_c:
            chemicals.append({
                "text":       ent.text.strip(),
                "normalized": clean,
            })
            seen_c.add(clean)

    return {
        "diseases":  diseases,
        "chemicals": chemicals,
    }