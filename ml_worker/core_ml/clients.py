import requests
import time
]
SNOWSTORM_BASE = "https://browser.ihtsdotools.org/snowstorm/snomed-ct"
SNOMED_BRANCH  = "MAIN"

class SnomedClient:
    """
    Queries the public SNOMED International Snowstorm server.
    Returns concepts, relationships, and ICD-10 maps.
    No license needed for reference use.
    """

    def __init__(self):
        self.base    = SNOWSTORM_BASE
        self.branch  = SNOMED_BRANCH
        self.session = requests.Session()
        self.session.headers.update({
            "Accept":       "application/json",
            "User-Agent": "EMR-Prototype/1.0 (hackathon, non-production)"
        })
        self._cache = {}

    def _get(self, endpoint: str, params: dict = None, retries: int = 3) -> dict:
        url = f"{self.base}/{endpoint}"
        cache_key = url + str(params)
        if cache_key in self._cache:
            return self._cache[cache_key]

        for attempt in range(retries):
            try:
                r = self.session.get(url, params=params, timeout=15)
                if r.status_code == 200:
                    data = r.json()
                    self._cache[cache_key] = data
                    return data
                elif r.status_code == 429:
                    time.sleep(2 ** attempt)
                else:
                    return {}
            except Exception as e:
                if attempt == retries - 1:
                    print(f"⚠️ SNOMED API error: {e}")
                time.sleep(1)
        return {}

    def search_concept(self, term: str, limit: int = 5) -> list:
        """
        Search SNOMED concepts by term.
        Returns list of {conceptId, fsn, pt, active}
        """
        data = self._get(
            f"{self.branch}/concepts",
            params={
                "term":         term,
                "limit":        limit,
                "activeFilter": True,
                "language":     "en",
            }
        )
        results = []
        for item in data.get("items", []):
            results.append({
                "concept_id": item.get("conceptId"),
                "fsn":        item.get("fsn", {}).get("term", ""),
                "pt":         item.get("pt",  {}).get("term", ""),
                "active":     item.get("active", True),
            })
        return results

    def get_icd10_map(self, concept_id: str) -> list:
        """
        Get ICD-10 codes mapped from a SNOMED concept.
        Uses the SNOMED→ICD-10 reference set.
        """
        data = self._get(
            f"{self.branch}/members",
            params={
                "referenceSet": "447562003",    # ICD-10 complex map reference set
                "referencedComponentId": concept_id,
                "limit": 10,
                "active": True,
            }
        )
        mappings = []
        for item in data.get("items", []):
            ad = item.get("additionalFields", {})
            icd_code = ad.get("mapTarget", "")
            if icd_code:
                mappings.append({
                    "icd10":      icd_code,
                    "map_rule":   ad.get("mapRule", ""),
                    "map_advice": ad.get("mapAdvice", ""),
                    "priority":   ad.get("mapPriority", 1),
                })
        return sorted(mappings, key=lambda x: x["priority"])

    def get_parents(self, concept_id: str) -> list:
        """Get parent concepts (IS_A relationships) for hierarchy context."""
        data = self._get(
            f"{self.branch}/concepts/{concept_id}/parents",
            params={"limit": 5, "form": "inferred"}
        )
        return [
            {"concept_id": p.get("conceptId"), "pt": p.get("pt", {}).get("term", "")}
            for p in data.get("items", [])
        ]

    def concept_to_icd10(self, term: str) -> dict:
        """
        Full pipeline: text → SNOMED concept → ICD-10 codes.
        Returns the best match with ICD codes.
        """
        concepts = self.search_concept(term, limit=3)
        if not concepts:
            return {}

        best = concepts[0]
        icd_maps = self.get_icd10_map(best["concept_id"])

        return {
            "snomed_id":   best["concept_id"],
            "snomed_name": best["pt"] or best["fsn"],
            "icd10_codes": [m["icd10"] for m in icd_maps[:3]],
            "primary_icd": icd_maps[0]["icd10"] if icd_maps else None,
        }


# ══════════════════════════════════════════════════════════════════════════════
# RXNORM CLIENT — Free NIH API, no key, no rate limits for normal use
# ══════════════════════════════════════════════════════════════════════════════
RXNORM_BASE = "https://rxnav.nlm.nih.gov/REST"

class RxNormClient:
    """
    NIH RxNorm API for:
    - Drug name lookup → RxCUI
    - Condition → drug recommendations (via MED-RT 'may_treat' relation)
    - Drug → contraindications (via MED-RT 'CI_with' relation)
    - Drug-drug interactions
    """

    def __init__(self):
        self.base    = RXNORM_BASE
        self.session = requests.Session()
        self._cache  = {}

    def _get(self, path: str, params: dict = None) -> dict:
        url = f"{self.base}/{path}"
        key = url + str(params)
        if key in self._cache:
            return self._cache[key]
        try:
            r = self.session.get(url, params=params, timeout=10)
            if r.status_code == 200:
                data = r.json()
                self._cache[key] = data
                return data
        except Exception:
            pass
        return {}

    def find_rxcui(self, drug_name: str):
        """Find RxCUI for a drug name."""
        data = self._get(f"rxcui.json", {"name": drug_name, "search": 2})
        ids  = data.get("idGroup", {}).get("rxnormId", [])
        return ids[0] if ids else None

    def drugs_for_condition(self, condition_name: str, limit: int = 8) -> list:
        """
        Find drugs indicated for a condition using MED-RT 'may_treat' relation.
        MED-RT (Medication Reference Terminology) is the VA/FDA standard for
        drug-condition relationships.
        """
        # First get RxClass for the condition
        data = self._get(
            "rxclass/classMembers.json",
            {
                "classId":    condition_name,
                "relaSource": "MEDRT",
                "rela":       "may_treat",
                "limit":      limit,
            }
        )
        members = data.get("drugMemberGroup", {}).get("drugMember", [])
        drugs = []
        for m in members:
            concept = m.get("minConcept", {})
            drugs.append({
                "name":   concept.get("name", ""),
                "rxcui":  concept.get("rxcui", ""),
                "tty":    concept.get("tty", ""),
                "source": "RxNorm MED-RT may_treat"
            })
        return drugs

    def drugs_by_search(self, condition_text: str, limit: int = 5) -> list:
        """
        Alternative: search NLM drug DB by condition string.
        Uses the Interaction API.
        """
        # Search for drug classes related to condition
        data = self._get(
            "rxclass/classSearch.json",
            {"classText": condition_text, "classTypes": "DISEASE", "limit": limit}
        )
        results = []
        for cls in data.get("rxclassInfoList", {}).get("rxclassInfo", []):
            ci = cls.get("classInfo", {})
            results.append({
                "class_id":   ci.get("classId", ""),
                "class_name": ci.get("className", ""),
                "class_type": ci.get("classType", ""),
                "source":     "RxNorm class search"
            })
        return results

    def check_interaction(self, rxcui_list: list) -> list:
        """Check drug-drug interactions between a list of RxCUIs."""
        if len(rxcui_list) < 2:
            return []
        data = self._get(
            "interaction/list.json",
            {"rxcuis": " ".join(rxcui_list)}
        )
        interactions = []
        for grp in data.get("fullInteractionTypeGroup", []):
            for fit in grp.get("fullInteractionType", []):
                for pair in fit.get("interactionPair", []):
                    interactions.append({
                        "severity":    pair.get("severity", ""),
                        "description": pair.get("description", ""),
                        "drugs":       [c.get("minConceptItem", {}).get("name", "")
                                       for c in pair.get("interactionConcept", [])],
                    })
        return interactions


# ══════════════════════════════════════════════════════════════════════════════
# OpenFDA Drug Context
# ══════════════════════════════════════════════════════════════════════════════
class OpenFDAClient:
    """Fetch real drug label data from OpenFDA for drug context."""
    FDA_URL = "https://api.fda.gov/drug/label.json"

    def __init__(self):
        self._cache = {}

    def search_drug_for_condition(self, condition: str, limit: int = 5) -> list:
        key = condition[:40]
        if key in self._cache:
            return self._cache[key]

        try:
            r = requests.get(
                self.FDA_URL,
                params={"search": f'indications_and_usage:"{condition}"', "limit": limit},
                timeout=10
            )
            if r.status_code != 200:
                return []

            results = []
            for rec in r.json().get("results", []):
                openfda = rec.get("openfda", {})
                generic = ", ".join(openfda.get("generic_name", []))[:80]
                brand   = ", ".join(openfda.get("brand_name", []))[:60]
                ind     = " ".join(rec.get("indications_and_usage", []))[:300]
                warn    = " ".join(rec.get("warnings", []))[:200]

                if not (generic or brand) or not ind:
                    continue
                results.append({
                    "generic":     generic,
                    "brand":       brand,
                    "indications": ind,
                    "warnings":    warn,
                    "source":      "OpenFDA label",
                })
            self._cache[key] = results
            return results
        except Exception:
            return []

snomed_client = SnomedClient()
rxnorm_client = RxNormClient()
fda_client = OpenFDAClient()