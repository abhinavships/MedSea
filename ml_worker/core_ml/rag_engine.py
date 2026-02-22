"""
Optimized RAG Engine with preloaded indexes and caching.
"""
import re
from dataclasses import dataclass
from typing import List, Optional
from functools import lru_cache
import numpy as np

from core_ml.model_loader import ModelRegistry
from core_ml.config import settings

@dataclass
class ICDResult:
    code: str
    description: str
    score: float
    category: str = ""

@dataclass
class DrugResult:
    generic: str
    brand: str
    indications: str
    score: float
    source: str = ""

class RAGEngine:
    """
    Retrieval-Augmented Generation engine using preloaded ChromaDB.
    All heavy lifting done at startup - queries are sub-100ms.
    """
    
    def __init__(self):
        self.registry = ModelRegistry()
    
    @property
    def icd_col(self):
        return self.registry.icd_collection
    
    @property
    def drug_col(self):
        return self.registry.drug_collection
    
    def _encode_query(self, query: str) -> list:
        """Encode a single query with BGE prefix."""
        return self.registry.encode([query], is_query=True)[0].tolist()
    
    
    def get_icd_codes(
        self,
        query: str,
        top_k: int = None,
        threshold: float = None
    ) -> List[ICDResult]:
        """
        Semantic search for ICD-10 codes.
        Uses cosine similarity via HNSW index.
        """
        top_k = top_k or settings.ICD_TOP_K
        threshold = threshold or settings.ICD_SCORE_THRESHOLD
        
        if self.icd_col.count() == 0:
            return []
        
        q_emb = self._encode_query(query)
        
        results = self.icd_col.query(
            query_embeddings=[q_emb],
            n_results=min(top_k * 2, self.icd_col.count()),  # Over-fetch for filtering
            include=["metadatas", "distances"]
        )
        
        out = []
        seen = set()
        
        for i in range(len(results["ids"][0])):
            score = results["distances"][0][i]
            if score > threshold:
                continue
            
            meta = results["metadatas"][0][i]
            code = meta.get("code", "")
            
            if code in seen:
                continue
            seen.add(code)
            
            out.append(ICDResult(
                code=code,
                description=meta.get("description", ""),
                score=round(score, 4)
            ))
            
            if len(out) >= top_k:
                break
        
        return out
    
    def get_differential_diagnosis(
        self,
        symptoms: List[str],
        top_k: int = 5
    ) -> List[ICDResult]:
        """
        Vector aggregation for differential diagnosis.
        Combines symptom embeddings into patient state vector.
        """
        if not symptoms or self.icd_col.count() == 0:
            return []
        
        # Encode all symptoms
        symptom_embeddings = self.registry.encode(symptoms)
        
        # Calculate mean vector (patient state)
        patient_vector = np.mean(symptom_embeddings, axis=0)
        patient_vector = patient_vector / np.linalg.norm(patient_vector)  # Normalize
        
        # Query with aggregated vector
        results = self.icd_col.query(
            query_embeddings=[patient_vector.tolist()],
            n_results=min(top_k * 2, self.icd_col.count()),
            include=["metadatas", "distances"]
        )
        
        out = []
        seen = set()
        
        for i in range(len(results["ids"][0])):
            score = results["distances"][0][i]
            meta = results["metadatas"][0][i]
            code = meta.get("code", "")
            
            if code in seen or score > 0.7:
                continue
            seen.add(code)
            
            # Convert distance to confidence percentage
            confidence = round((1 - score) * 100, 1)
            
            out.append(ICDResult(
                code=code,
                description=meta.get("description", ""),
                score=round(score, 4),
                category=f"{confidence}% confidence"
            ))
            
            if len(out) >= top_k:
                break
        
        return out

    
    def get_drugs(
        self,
        query: str,
        top_k: int = None,
        threshold: float = None
    ) -> List[DrugResult]:
        """Semantic search for drug recommendations."""
        top_k = top_k or settings.DRUG_TOP_K
        threshold = threshold or settings.DRUG_SCORE_THRESHOLD
        
        if self.drug_col.count() == 0:
            return []
        
        q_emb = self._encode_query(query)
        
        results = self.drug_col.query(
            query_embeddings=[q_emb],
            n_results=min(top_k * 2, self.drug_col.count()),
            include=["metadatas", "distances"]
        )
        
        out = []
        seen = set()
        
        for i in range(len(results["ids"][0])):
            score = results["distances"][0][i]
            if score > threshold:
                continue
            
            meta = results["metadatas"][0][i]
            key = (meta.get("generic", "") or meta.get("brand", "")).lower()
            
            if key in seen:
                continue
            seen.add(key)
            
            out.append(DrugResult(
                generic=meta.get("generic", ""),
                brand=meta.get("brand", ""),
                indications=meta.get("indications", "")[:300],
                score=round(score, 4),
                source=query[:50]
            ))
            
            if len(out) >= top_k:
                break
        
        return out
    
    def get_treatment_plan(
        self,
        diagnosis: str,
        symptoms: List[str] = None,
        top_k: int = 5
    ) -> List[DrugResult]:
        """
        Dual-query drug recommendation.
        Queries by diagnosis AND symptoms, then fuses results.
        """
        results_by_key: dict = {}
        
        # Query 1: By diagnosis
        for dr in self.get_drugs(diagnosis, top_k=top_k):
            key = (dr.generic or dr.brand).lower()
            results_by_key.setdefault(key, []).append(dr)
        
        # Query 2: By symptoms (if provided)
        if symptoms:
            symptom_query = " ".join(symptoms[:5])
            for dr in self.get_drugs(symptom_query, top_k=top_k):
                key = (dr.generic or dr.brand).lower()
                results_by_key.setdefault(key, []).append(dr)
        
        # Fuse results: average scores, prefer drugs matching multiple queries
        fused = []
        for key, entries in results_by_key.items():
            avg_score = sum(e.score for e in entries) / len(entries)
            best = min(entries, key=lambda x: x.score)
            best.score = round(avg_score, 4)
            best.source = f"matched {len(entries)} queries"
            fused.append(best)
        
        return sorted(fused, key=lambda x: x.score)[:top_k]