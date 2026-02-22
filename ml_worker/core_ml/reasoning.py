import re
from collections import defaultdict
from datetime import datetime

class ClinicalReasoningEngine:
    """
    Orchestrates all knowledge sources to produce a clinical assessment.

    Pipeline:
    1. Clean NER terms
    2. PyHPO → score diseases by symptom-phenotype overlap
    3. HPO similarity → Resnik set-level scoring
    4. SNOMED → map top conditions to ICD-10
    5. ICD RAG → semantic search for extra coverage
    6. RxNorm + OpenFDA → drug recommendations
    7. Generate risk flags & investigations
    """

    def __init__(self, kg, snomed_client, rxnorm_client, icd_rag, fda_client):
        self.kg = kg
        self.snomed = snomed_client
        self.rx = rxnorm_client
        self.rag = icd_rag
        self.fda = fda_client

    def reason(self, entities: dict, vitals: list, patient: dict, duration: dict) -> dict:
        raw_diseases = [d["text"] for d in entities.get("diseases", [])]
        raw_chemicals = [c["text"] for c in entities.get("chemicals", [])]

        clinical_terms = [t for t in raw_diseases if len(t) > 2 and not t.isdigit()]

        hpo_ranked = self.kg.score_diseases(clinical_terms, duration_days=duration.get("days"))

        try:
            resnik_ranked = self.kg.patient_disease_similarity(clinical_terms, top_n=5)
        except Exception:
            resnik_ranked = []

        disease_map = {}
        for r in hpo_ranked:
            disease_map[r["disease_name"]] = r.copy()
            disease_map[r["disease_name"]]["resnik_boost"] = 0

        for r in resnik_ranked:
            name = r["disease_name"]
            if name in disease_map:
                boost = min(r["similarity"] * 15, 10)
                disease_map[name]["confidence_pct"] = min(disease_map[name]["confidence_pct"] + boost, 99.9)
                disease_map[name]["resnik_boost"] = round(boost, 2)
            else:
                disease_map[name] = {
                    "disease_name": name,
                    "disease_id": r["disease_id"],
                    "confidence_pct": round(r["similarity"] * 60, 1),
                    "confidence_label": "LOW",
                    "confidence_meaning": f"Detected via Resnik set similarity ({r['similarity']:.3f})",
                    "matched_symptoms": [],
                    "symptom_count": 0,
                    "reasoning": f"HPO set similarity score: {r['similarity']:.3f}",
                    "source": "HPO Resnik similarity",
                    "duration_note": "",
                }

        ranked_diseases = sorted(disease_map.values(), key=lambda x: x["confidence_pct"], reverse=True)[:10]

        for d in ranked_diseases:
            c = d["confidence_pct"]
            d["confidence_label"] = "HIGH" if c >= 75 else "MODERATE" if c >= 50 else "LOW" if c >= 25 else "UNLIKELY"
            d["confidence_meaning"] = self.kg._confidence_meaning(c)

        for disease in ranked_diseases[:5]:
            name = disease["disease_name"]
            try:
                snomed_map = self.snomed.concept_to_icd10(name)
                if snomed_map.get("primary_icd"):
                    disease["icd10_codes"] = snomed_map.get("icd10_codes", [])
                    disease["primary_icd"] = snomed_map.get("primary_icd", "")
                    disease["snomed_id"] = snomed_map.get("snomed_id", "")
                    disease["snomed_name"] = snomed_map.get("snomed_name", name)
            except Exception:
                pass

        rag_icd_results = []
        seen_codes = {code for d in ranked_diseases for code in d.get("icd10_codes", []) if code}

        for term in clinical_terms[:8]:
            try:
                rag_hits = self.rag.search(term, top_k=2, threshold=0.55)
                for hit in rag_hits:
                    if hit["code"] not in seen_codes:
                        hit["for_term"] = term
                        rag_icd_results.append(hit)
                        seen_codes.add(hit["code"])
            except Exception:
                continue

        treatment_plan = []
        seen_drugs = set()

        for disease in ranked_diseases[:4]:
            d_name = disease["disease_name"]
            try:
                rx_classes = self.rx.drugs_by_search(d_name, limit=3)
            except Exception:
                rx_classes = []

            try:
                fda_drugs = self.fda.search_drug_for_condition(d_name, limit=3)
            except Exception:
                fda_drugs = []

            drugs_for_this = []
            for fda_d in fda_drugs:
                key = (fda_d["generic"] or fda_d["brand"]).lower()[:30]
                if key and key not in seen_drugs:
                    seen_drugs.add(key)
                    drugs_for_this.append({
                        "generic": fda_d["generic"],
                        "brand": fda_d["brand"],
                        "indications": fda_d["indications"][:200],
                        "warnings": fda_d["warnings"][:150],
                        "source": "OpenFDA label",
                    })

            treatment_plan.append({
                "condition": d_name,
                "confidence": disease["confidence_pct"],
                "primary_icd": disease.get("primary_icd", ""),
                "rx_classes": [r["class_name"] for r in rx_classes[:3]],
                "fda_drugs": drugs_for_this,
            })

        risk_flags = self._generate_risk_flags(vitals, ranked_diseases)
        investigations = self._suggest_investigations(ranked_diseases[:3], vitals)

        return {
            "ranked_diseases": ranked_diseases,
            "rag_icd_results": rag_icd_results,
            "treatment_plan": treatment_plan,
            "risk_flags": risk_flags,
            "investigations": investigations,
            "clinical_terms": clinical_terms,
            "chemicals_mentioned": raw_chemicals,
        }

    def _generate_risk_flags(self, vitals: list, diseases: list) -> list:
        flags = []
        for v in vitals:
            if "CRITICAL" in v["flag"]:
                flags.append({
                    "level": "CRITICAL",
                    "trigger": f"Vital sign: {v['name']}",
                    "message": f"{v['name'].replace('_', ' ').title()} = {v['value']} {v['unit']}",
                    "action": "Immediate clinical assessment required"
                })
            elif v["flag"] in ("HIGH", "LOW"):
                flags.append({
                    "level": " ABNORMAL",
                    "trigger": f"Vital sign: {v['name']}",
                    "message": f"{v['name'].replace('_', ' ').title()} = {v['value']} {v['unit']} ({v['flag']})",
                    "action": v["interpretation"]
                })

        URGENT_TERMS = {
            "sepsis": (" URGENT", "Sepsis protocol — blood cultures, IV antibiotics, fluids stat"),
            "myocardial": (" URGENT", "Possible ACS — ECG + Troponin STAT, cardiology referral"),
            "infarction": (" URGENT", "Possible MI — ECG + Troponin STAT"),
            "meningitis": (" URGENT", "Possible meningitis — LP after CT, IV antibiotics"),
            "pulmonary embolism": (" URGENT", "Possible PE — D-dimer, CT-PA, anticoagulation"),
            "stroke": (" URGENT", "Stroke alert — CT head, neurology consult"),
            "ketoacidosis": (" URGENT", "DKA — IV insulin, electrolytes, fluids"),
            "appendicitis": (" URGENT", "Surgical emergency — urgent surgical consult"),
            "pneumonia": (" MONITOR", "Monitor O2, CXR, consider admission if SpO2 <92%"),
            "heart failure": (" MONITOR", "Fluid balance, BNP, echo referral"),
        }

        for d in diseases[:3]:
            d_lower = d["disease_name"].lower()
            for keyword, (level, action) in URGENT_TERMS.items():
                if keyword in d_lower:
                    flags.append({
                        "level": level,
                        "trigger": f"Diagnosis: {d['disease_name']}",
                        "message": f"{d['disease_name']} in differential ({d['confidence_pct']}% confidence)",
                        "action": action
                    })
                    break

        return list({f["message"]: f for f in flags}.values())

    def _suggest_investigations(self, top_diseases: list, vitals: list) -> list:
        investigations = []
        seen = set()

        INVESTIGATION_RULES = [
            ("fever", "CBC with differential", "urgent", "Assess WBC for infection"),
            ("pneumon", "Chest X-ray (CXR PA view)", "urgent", "Confirm infiltrate, assess severity"),
            ("pneumon", "Sputum culture + sensitivity", "urgent", "Guide antibiotic choice"),
            ("covid", "SARS-CoV-2 RT-PCR", "urgent", "Confirm COVID-19"),
            ("influenza", "Influenza rapid antigen test", "routine", "Confirm influenza subtype"),
            ("diabetes", "Fasting blood glucose", "routine", "Confirm glycaemia"),
            ("diabetes", "HbA1c", "routine", "Assess 3-month glucose control"),
            ("diabetes", "Serum creatinine + eGFR", "routine", "Screen for diabetic nephropathy"),
            ("hypertension", "ECG 12-lead", "routine", "Assess LVH, cardiac effects"),
            ("myocardial", "Troponin I or T (serial)", "stat", "Myocardial damage marker"),
            ("sepsis", "Blood cultures x2", "stat", "Identify organism"),
            ("sepsis", "Serum lactate", "stat", "Assess tissue perfusion"),
            ("kidney", "Serum creatinine + BUN", "routine", "Renal function"),
            ("anemia", "Peripheral blood smear", "routine", "Morphology, reticulocytes"),
            ("anemia", "Serum iron, TIBC, ferritin", "routine", "Iron deficiency vs other"),
        ]

        for disease in top_diseases:
            d_lower = disease["disease_name"].lower()
            for keyword, test, urgency, rationale in INVESTIGATION_RULES:
                if keyword in d_lower and test not in seen:
                    seen.add(test)
                    investigations.append({
                        "test": test, "urgency": urgency,
                        "rationale": rationale, "for": disease["disease_name"],
                    })

        for v in vitals:
            if v["name"] == "spo2" and v["flag"] in ("LOW", "CRITICAL-LOW"):
                if "Continuous SpO2 monitoring" not in seen:
                    investigations.append({
                        "test": "Continuous SpO2 + pulse oximetry monitoring",
                        "urgency": "stat", "rationale": f"SpO2 {v['value']}% — below safe threshold",
                        "for": "All conditions"
                    })

        urgency_order = {"stat": 0, "urgent": 1, "routine": 2}
        return sorted(investigations, key=lambda x: urgency_order.get(x["urgency"], 3))


def build_emr_report(patient: dict, vitals: list, duration: dict, reasoning: dict, transcript: str) -> dict:
    now = datetime.now()
    emr_id = f"EMR-{now.strftime('%Y%m%d-%H%M%S')}"
    ranked = reasoning["ranked_diseases"]
    primary = ranked[0] if ranked else {}

    # Subjective
    subjective = {
        "patient": {
            **patient,
            "demographic_summary": _build_demographic(patient),
        },
        "chief_complaint": _extract_chief_complaint(transcript),
        "history_of_presenting_illness": {
            "full_text": transcript.strip(),
            "duration": duration.get("raw", "not specified"),
            "duration_days": duration.get("days"),
            "acuity": "Acute" if duration.get("acute") else "Subacute" if duration.get("subacute") else "Chronic" if duration.get("chronic") else "Unspecified",
        },
        "reported_symptoms": [d["text"] for d in (reasoning.get("_raw_entities_diseases", []) or [])],
        "reported_medications_or_chemicals": reasoning.get("chemicals_mentioned", []),
    }

    objective = {
        "vitals": vitals,
        "vitals_summary": _vitals_summary(vitals),
        "vitals_interpretation": _interpret_vitals(vitals),
    }

    primary_dx = {
        "condition": primary.get("disease_name", "Undetermined — insufficient data"),
        "icd10_primary_code": primary.get("primary_icd", ""),
        "icd10_all_codes": primary.get("icd10_codes", []),
        "snomed_id": primary.get("snomed_id", ""),
        "confidence_pct": primary.get("confidence_pct", 0),
        "confidence_label": primary.get("confidence_label", ""),
        "confidence_explanation": primary.get("confidence_meaning", ""),
        "matched_symptoms": primary.get("matched_symptoms", []),
        "reasoning_narrative": primary.get("reasoning", ""),
    } if primary else {}

    differentials = [
        {
            "rank": i,
            "condition": d["disease_name"],
            "icd10": d.get("primary_icd", ""),
            "confidence_pct": d["confidence_pct"],
            "confidence_label": d["confidence_label"],
            "confidence_explanation": d["confidence_meaning"],
            "matched_symptoms": [s["symptom"] for s in d.get("matched_symptoms", [])[:4]],
            "reasoning": d.get("reasoning", ""),
        } for i, d in enumerate(ranked[1:6], 2)
    ]

    all_icd = {}
    for d in ranked[:8]:
        for code in d.get("icd10_codes", []):
            if code:
                all_icd[code] = {
                    "code": code, "condition": d["disease_name"],
                    "confidence": d["confidence_pct"], "source": "SNOMED → ICD-10 map",
                }
    for r in reasoning.get("rag_icd_results", []):
        if r["code"] not in all_icd:
            all_icd[r["code"]] = {
                "code": r["code"], "description": r["description"],
                "confidence": r["confidence_pct"], "source": "ICD-10 RAG",
            }

    assessment = {
        "primary_diagnosis": primary_dx,
        "differential_diagnoses": differentials,
        "differential_narrative": _build_differential_narrative(primary, differentials, vitals, duration),
        "all_icd10_codes": list(all_icd.values()),
        "comorbidity_interactions": _comorbidity_notes(ranked[:5]),
        "risk_flags": reasoning.get("risk_flags", []),
    }

    medications = []
    for tx in reasoning.get("treatment_plan", []):
        for drug in tx.get("fda_drugs", []):
            medications.append({
                "for_condition": tx["condition"],
                "drug_generic": drug["generic"],
                "drug_brand": drug.get("brand", ""),
                "indications": drug["indications"][:300],
                "warnings": drug.get("warnings", "")[:200],
            })
        for cls in tx.get("rx_classes", []):
            medications.append({"for_condition": tx["condition"], "drug_class": cls})

    plan = {
        "medications": medications[:12],
        "investigations": reasoning.get("investigations", [])[:15],
        "referrals": _suggest_referrals(ranked[:5], vitals),
        "follow_up": _suggest_followup(primary.get("confidence_label", "LOW"), vitals),
        "admission_note": _admission_note(vitals, ranked[:3]),
    }

    return {
        "emr_metadata": {
            "emr_id": emr_id,
            "generated_at": now.strftime("%d %B %Y, %H:%M:%S"),
            "status": "DRAFT — Requires physician review",
        },
        "subjective": subjective,
        "objective": objective,
        "assessment": assessment,
        "plan": plan,
        "patient_summary": _build_patient_summary(patient, vitals, primary_dx, medications, plan["investigations"]),
        "disclaimer": "AI-generated EMR. Must be reviewed by a licensed physician.",
    }

def _build_demographic(patient: dict) -> str:
    parts = [patient.get("name", "Unknown")]
    if "age" in patient: parts.append(f"{patient['age']} years")
    if "gender" in patient: parts.append(patient["gender"])
    return ", ".join(parts)

def _extract_chief_complaint(text: str) -> str:
    sentences = [s.strip() for s in re.split(r"[.\n]", text.strip()) if len(s.strip()) > 20]
    return sentences[0][:250] if sentences else "Not specified"

def _vitals_summary(vitals: list) -> str:
    critical = [v for v in vitals if "CRITICAL" in v["flag"]]
    abnormal = [v for v in vitals if v["flag"] in ("HIGH", "LOW")]
    if critical: return f" CRITICAL VALUES: {', '.join(v['name'] for v in critical)}."
    if abnormal: return f"Abnormal vitals: {', '.join(v['name'] for v in abnormal)}."
    return "All recorded vitals within acceptable limits."

def _interpret_vitals(vitals: list) -> list:
    return [{"name": v["name"].replace("_", " ").title(), "value": f"{v['value']} {v['unit']}", "status": v["flag"]} for v in vitals]

def _build_differential_narrative(primary: dict, diffs: list, vitals: list, duration: dict) -> str:
    if not primary: return "Insufficient data."
    p_name, p_conf = primary.get("disease_name", "Unknown"), primary.get("confidence_pct", 0)
    return f"Clinical picture most strongly suggests {p_name} ({p_conf:.1f}% confidence). Differentials include {', '.join(d['condition'] for d in diffs[:3])}."

def _comorbidity_notes(diseases: list) -> list:
    notes, d_names = [], [d["disease_name"].lower() for d in diseases]
    if any("diabetes" in n for n in d_names) and any("kidney" in n for n in d_names):
        notes.append(" Diabetic nephropathy risk: Check renal function.")
    return notes

def _suggest_referrals(diseases: list, vitals: list) -> list:
    if [v for v in vitals if "CRITICAL" in v["flag"]]:
        return [{"department": "Emergency", "priority": "IMMEDIATE", "reason": "Vital instability"}]
    return [{"department": "Primary Care", "priority": "routine", "reason": "Ongoing monitoring"}]

def _suggest_followup(conf: str, vitals: list) -> dict:
    if any("CRITICAL" in v["flag"] for v in vitals) or conf == "HIGH":
        return {"timeframe": "24-48 hours", "mode": "In-person"}
    return {"timeframe": "1-2 weeks", "mode": "Routine"}

def _admission_note(vitals: list, diseases: list) -> str:
    if any("CRITICAL" in v["flag"] for v in vitals): return " ADMIT: Critical vitals."
    return "Outpatient management appropriate."

def _build_patient_summary(p, v, dx, m, i) -> str:
    cond = dx.get("condition", "evaluation") if dx else "evaluation"
    return f"You were seen for {cond}. Please follow up as advised."
_engine = None

def init_engine():
    """
    Initializes the reasoning engine using the globally instantiated models/clients.
    Called inside FastAPI lifespan.
    """
    global _engine
    if _engine is None:
        from core_ml.hpo import hpo_kg
        from core_ml.rag import icd_rag
        from core_ml.clients import snomed_client, rxnorm_client, fda_client

        _engine = ClinicalReasoningEngine(
            kg=hpo_kg,
            snomed_client=snomed_client,
            rxnorm_client=rxnorm_client,
            icd_rag=icd_rag,
            fda_client=fda_client
        )
        print("Clinical Reasoning Engine initialized.")

def get_engine():
    return _engine