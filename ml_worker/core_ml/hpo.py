import networkx as nx
from collections import defaultdict
from pyhpo import Ontology, HPOSet
import warnings

warnings.filterwarnings("ignore")

print("Loading HPO Ontology (this caches ~30MB in memory)...")
# This single call loads all 13,000+ HPO terms, hierarchy, and 156,000+ disease annotations.
_ = Ontology()
print(f"✅ HPO loaded: {len(list(Ontology))} terms, {len(list(Ontology.omim_diseases))} OMIM diseases.")

# ─────────────────────────────────────────────────────────────
# Helper Functions
# ─────────────────────────────────────────────────────────────
def _get_ic(hpo_term) -> float:
    """
    Safely retrieve the OMIM information content from an HPO term.
    Rarer terms have higher Information Content (IC).
    """
    try:
        ic = hpo_term.information_content
        if hasattr(ic, "omim"):
            val = ic.omim
        elif hasattr(ic, "__getitem__"):
            val = ic["omim"]
        else:
            val = float(ic)
        return float(val) if val else 1.0
    except Exception:
        return 1.0

def _build_hpo_set(hpo_terms: list):
    """
    Safely build an HPOSet from a list of HPOTerm objects across different PyHPO versions.
    """
    if not hpo_terms:
        return None
    try:
        return HPOSet(hpo_terms)
    except (TypeError, ValueError):
        pass
    try:
        int_ids = [int(str(t.id).replace("HP:", "")) for t in hpo_terms]
        return HPOSet(int_ids)
    except Exception:
        pass
    try:
        return HPOSet.from_queries([t.name for t in hpo_terms])
    except Exception:
        return None

def _disease_hpo_set(disease):
    """
    Safely get HPOSet for a disease (handles property vs method differences in PyHPO versions).
    """
    try:
        result = disease.hpo_set
        if callable(result):
            return result()
        return result
    except Exception:
        return None

# ─────────────────────────────────────────────────────────────
# HPO Knowledge Graph Class
# ─────────────────────────────────────────────────────────────
class HPOKnowledgeGraph:
    """
    Knowledge Graph built entirely from the Human Phenotype Ontology.
    """
    def __init__(self):
        self.ontology = Ontology
        self.G = nx.MultiDiGraph()
        self._term_cache = {}    # text → HPOTerm
        self._disease_cache = {} # disease_id → disease object

    def find_hpo_term(self, text: str):
        """
        Search HPO for a clinical term using exact match and substring fallback.
        """
        if text in self._term_cache:
            return self._term_cache[text]

        # 1. Exact match
        try:
            term = self.ontology.get_hpo_object(text)
            self._term_cache[text] = term
            return term
        except (KeyError, RuntimeError):
            pass

        # 2. Substring search
        try:
            matches = list(self.ontology.search(text))
        except Exception:
            matches = []

        if matches:
            # Pick the match where the term name is most similar in length (avoids broad parents)
            best = min(matches, key=lambda t: abs(len(t.name) - len(text)))
            self._term_cache[text] = best
            return best

        self._term_cache[text] = None
        return None

    def score_diseases(self, clinical_terms: list, duration_days: int = None) -> list:
        """
        Score diseases by how many patient symptoms overlap with the disease's phenotype.
        Weights specific (high IC) symptoms heavier.
        """
        disease_scores  = defaultdict(float)
        disease_matched = defaultdict(list)
        disease_objects = {}

        for term_text in clinical_terms:
            hpo_term = self.find_hpo_term(term_text)
            if hpo_term is None:
                continue

            ic = _get_ic(hpo_term)
            weight = max(ic, 0.1)

            # Get OMIM diseases
            try:
                omim_diseases = list(hpo_term.omim_diseases)
            except Exception:
                omim_diseases = []

            for disease in omim_diseases:
                d_id = disease.id
                disease_scores[d_id] += weight
                disease_objects[d_id] = disease
                disease_matched[d_id].append({
                    "symptom":   term_text,
                    "hpo_term":  hpo_term.name,
                    "hpo_id":    str(hpo_term.id),
                    "ic_weight": round(weight, 3),
                })

            # Get ORPHA diseases
            try:
                orpha_diseases = list(hpo_term.orpha_diseases)
            except Exception:
                orpha_diseases = []

            for disease in orpha_diseases:
                d_id = f"ORPHA:{disease.id}"
                disease_scores[d_id] += weight * 0.8  # slightly lower weight for ORPHA
                disease_objects[d_id] = disease
                disease_matched[d_id].append({
                    "symptom":   term_text,
                    "hpo_term":  hpo_term.name,
                    "hpo_id":    str(hpo_term.id),
                    "ic_weight": round(weight, 3),
                })

        if not disease_scores:
            return []

        # Normalise scores to 0-100
        max_score = max(disease_scores.values())
        ranked = []
        
        for d_id, score in sorted(disease_scores.items(), key=lambda x: x[1], reverse=True)[:30]:
            disease = disease_objects[d_id]
            norm_confidence = min(round((score / max_score) * 100, 1), 99.9)

            # Duration modifier logic
            duration_note = ""
            if duration_days is not None:
                d_name_lower = disease.name.lower()
                chronic_keywords = ["chronic", "type 2", "diabetes", "hypertension", "hypothyroid", "ckd", "copd", "heart failure"]
                acute_keywords   = ["acute", "pneumonia", "influenza", "covid", "appendicitis", "infarction", "sepsis"]
                is_chronic = any(k in d_name_lower for k in chronic_keywords)
                is_acute   = any(k in d_name_lower for k in acute_keywords)

                if duration_days <= 14 and is_chronic and not is_acute:
                    norm_confidence *= 0.7
                    duration_note = "Score adjusted down: chronic condition, but acute presentation"
                elif duration_days > 21 and is_acute and not is_chronic:
                    norm_confidence *= 0.75
                    duration_note = "Score adjusted down: acute condition, but prolonged presentation"
                elif duration_days > 60 and is_chronic:
                    norm_confidence = min(norm_confidence * 1.15, 99.9)
                    duration_note = "Score boosted: chronic condition consistent with duration"

            matched_symptoms = disease_matched[d_id]
            reasoning = self._build_reasoning(disease, matched_symptoms, norm_confidence)

            ranked.append({
                "disease_id":         str(d_id),
                "disease_name":       disease.name,
                "raw_score":          round(score, 3),
                "confidence_pct":     round(norm_confidence, 1),
                "confidence_label":   self._confidence_label(norm_confidence),
                "confidence_meaning": self._confidence_meaning(norm_confidence),
                "matched_symptoms":   matched_symptoms,
                "symptom_count":      len(matched_symptoms),
                "duration_note":      duration_note,
                "reasoning":          reasoning,
                "source":             "HPO OMIM annotations",
            })

        return sorted(ranked, key=lambda x: x["confidence_pct"], reverse=True)[:15]

    def _confidence_label(self, pct: float) -> str:
        if pct >= 80: return "HIGH"
        if pct >= 55: return "MODERATE"
        if pct >= 30: return "LOW"
        return "UNLIKELY"

    def _confidence_meaning(self, pct: float) -> str:
        if pct >= 80:
            return "Strong match: Multiple specific symptoms align with this condition. High prior probability."
        if pct >= 55:
            return "Moderate match: Several symptoms are consistent. Should be on the differential."
        if pct >= 30:
            return "Low-moderate match: Some symptom overlap. Consider if first-line workup is negative."
        return "Weak match: Limited symptom overlap. Unlikely primary diagnosis."

    def _build_reasoning(self, disease, matched_symptoms: list, confidence: float) -> str:
        sym_list = ", ".join(f"'{s['symptom']}' (HPO: {s['hpo_term']}, IC={s['ic_weight']})" for s in matched_symptoms[:4])
        high_ic  = sorted(matched_symptoms, key=lambda x: x["ic_weight"], reverse=True)
        key_sym  = high_ic[0] if high_ic else None
        
        key_note = ""
        if key_sym:
            spec = "highly specific" if key_sym['ic_weight'] > 3 else "moderately specific"
            key_note = f" The most discriminating finding is '{key_sym['symptom']}' (information content {key_sym['ic_weight']:.2f} — {spec})."

        return f"{disease.name} matches {len(matched_symptoms)} of the patient's reported symptoms: {sym_list}.{key_note} Overall confidence: {confidence:.1f}%."

    def patient_disease_similarity(self, clinical_terms: list, top_n: int = 10) -> list:
        """
        Uses PyHPO's built-in Resnik similarity scoring.
        Compares the ENTIRE SET of patient HPO terms to ENTIRE disease HPO profiles.
        """
        valid_terms = []
        for t in clinical_terms:
            hpo_t = self.find_hpo_term(t)
            if hpo_t:
                valid_terms.append(hpo_t)

        if len(valid_terms) < 2:
            return []  # need at least 2 terms for set similarity

        patient_set = _build_hpo_set(valid_terms)
        if patient_set is None:
            return []

        results = []
        for disease in self.ontology.omim_diseases:
            try:
                disease_set = _disease_hpo_set(disease)
                if disease_set is None or len(disease_set) < 2:
                    continue
                # Resnik similarity: information-content based
                sim = patient_set.similarity(disease_set, method="resnik")
                if sim > 0.1:
                    results.append({
                        "disease_name": disease.name,
                        "disease_id":   str(disease.id),
                        "similarity":   round(sim, 4),
                        "source":       "HPO set similarity (Resnik)"
                    })
            except Exception:
                continue

        return sorted(results, key=lambda x: x["similarity"], reverse=True)[:top_n]

    def build_patient_graph(self, clinical_terms: list, ranked_diseases: list) -> nx.MultiDiGraph:
        """
        Build a NetworkX patient-specific Knowledge Graph from HPO data.
        """
        G = nx.MultiDiGraph()

        # Add symptom nodes
        for term_text in clinical_terms:
            hpo_term = self.find_hpo_term(term_text)
            if hpo_term:
                G.add_node(hpo_term.name, type="Symptom", hpo_id=str(hpo_term.id), ic=_get_ic(hpo_term), user_text=term_text)

        # Add disease nodes + INDICATES edges
        for disease_entry in ranked_diseases[:10]:
            d_name = disease_entry["disease_name"]
            G.add_node(d_name, type="Condition", disease_id=disease_entry["disease_id"], confidence=disease_entry["confidence_pct"])

            for sym in disease_entry["matched_symptoms"]:
                hpo_name = sym["hpo_term"]
                if G.has_node(hpo_name) or sym["symptom"] in clinical_terms:
                    G.add_edge(sym["hpo_term"], d_name, rel="INDICATES", weight=sym["ic_weight"], evidence="HPO OMIM annotation")

        # Add HPO IS_A hierarchy for top symptoms
        for term_text in clinical_terms[:5]:
            hpo_term = self.find_hpo_term(term_text)
            if hpo_term:
                try:
                    parents = list(hpo_term.parents)[:2]
                except Exception:
                    parents = []
                for parent in parents:
                    G.add_node(parent.name, type="HPO_Parent", hpo_id=str(parent.id))
                    G.add_edge(hpo_term.name, parent.name, rel="IS_A", evidence="HPO hierarchy")

        return G

# Export a singleton instance of the Knowledge Graph
hpo_kg = HPOKnowledgeGraph()