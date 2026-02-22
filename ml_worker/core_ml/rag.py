import os
import re
import io
import zipfile
import requests
import warnings
import numpy as np
import pandas as pd
import chromadb
from pathlib import Path
from tqdm.auto import tqdm
from sentence_transformers import SentenceTransformer

warnings.filterwarnings("ignore")
WORKDIR = Path("/app/data")
CHROMA_DIR = str(WORKDIR / "chroma_db")
ICD_CACHE = str(WORKDIR / "icd10_cache.csv")
WORKDIR.mkdir(parents=True, exist_ok=True)


class ICD10RAG:
    """
    Vector store of ICD-10-CM codes.
    Auto-downloads from CDC FTP or GitHub mirrors if not cached.
    Then provides semantic search: "high blood sugar" → E11.65 (Type 2 DM hyperglycemia)
    """

    COL_NAME = "icd10_v5"

    ICD_SOURCES = [
        "https://raw.githubusercontent.com/kamillamagna/ICD-10-CSV/master/codes.csv",
        "https://raw.githubusercontent.com/k4m4/icd-10/master/icd10.json",
        "https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Publications/ICD10CM/2025/icd10cm-codes-April-2025.zip",
    ]

    def __init__(self):
        print("Loading embedding model (BAAI/bge-small-en-v1.5 ~130MB)...")
        self.embedder = SentenceTransformer("BAAI/bge-small-en-v1.5")
        print("Embedder ready")
        
        self.db = chromadb.PersistentClient(path=CHROMA_DIR)
        self.col = self.db.get_or_create_collection(
            self.COL_NAME, metadata={"hnsw:space": "cosine"}
        )

    @property
    def is_built(self):
        return self.col.count() > 5

    def _embed(self, texts: list) -> np.ndarray:
        return self.embedder.encode(
            texts, batch_size=128, convert_to_numpy=True,
            normalize_embeddings=True, show_progress_bar=False
        )

    def _embed_query(self, q: str) -> list:
        return self._embed(
            [f"Represent this sentence for searching relevant passages: {q}"]
        )[0].tolist()

    def _download_icd(self) -> pd.DataFrame:
        try:
            print("Trying ICD-10 CSV source...")
            r = requests.get(self.ICD_SOURCES[0], timeout=30)
            if r.status_code == 200:
                from io import StringIO
                df = pd.read_csv(StringIO(r.text), dtype=str)
                df.columns = [c.strip().lower() for c in df.columns]
                code_col = next((c for c in df.columns if "code" in c), None)
                desc_col = next((c for c in df.columns if any(k in c for k in ["desc", "long", "short", "name"])), None)
                if code_col and desc_col:
                    df = df[[code_col, desc_col]].rename(columns={code_col: "code", desc_col: "description"})
                    df["code"] = df["code"].str.upper().str.strip()
                    df = df.dropna().drop_duplicates("code")
                    if len(df) > 100:
                        print(f"✓ Got {len(df)} codes from CSV source")
                        return df
        except Exception as e:
            print(f"CSV source failed: {e}")

        try:
            print("Trying ICD-10 JSON source...")
            r = requests.get(self.ICD_SOURCES[1], timeout=30)
            if r.status_code == 200:
                data = r.json()
                df = pd.DataFrame([
                    {"code": k.upper().strip(), "description": v.strip()}
                    for k, v in data.items()
                ])
                if len(df) > 100:
                    print(f"✓ Got {len(df)} codes from JSON source")
                    return df
        except Exception as e:
            print(f"JSON source failed: {e}")

        try:
            print("Trying CDC zip source (slow, ~30MB)...")
            r = requests.get(self.ICD_SOURCES[2], timeout=120, stream=True)
            if r.status_code == 200:
                z = zipfile.ZipFile(io.BytesIO(r.content))
                txt_files = [n for n in z.namelist() if n.lower().endswith(".txt") and "order" not in n.lower()]
                if txt_files:
                    raw = z.read(txt_files[0]).decode("utf-8", errors="ignore")
                    rows = []
                    for line in raw.splitlines():
                        m = re.match(r'^([A-Z][A-Z0-9]{1,6})\s{2,}(.+)$', line.strip())
                        if m:
                            rows.append({"code": m.group(1), "description": m.group(2).strip()})
                    if rows:
                        df = pd.DataFrame(rows)
                        print(f"✓ Got {len(df)} codes from CDC")
                        return df
        except Exception as e:
            print(f"CDC source failed: {e}")

        print("All downloads failed - using built-in ICD-10 dataset (80+ codes)")
        return pd.DataFrame([
            {"code": "J18.9",  "description": "Pneumonia, unspecified organism"},
            {"code": "J18.1",  "description": "Lobar pneumonia, unspecified organism"},
            {"code": "J22",    "description": "Unspecified acute lower respiratory infection"},
            {"code": "J06.9",  "description": "Acute upper respiratory infection, unspecified"},
            {"code": "J11.1",  "description": "Influenza with other respiratory manifestations"},
            {"code": "U07.1",  "description": "COVID-19"},
            {"code": "A15.0",  "description": "Tuberculosis of lung"},
            {"code": "J45.901","description": "Unspecified asthma with acute exacerbation"},
            {"code": "J44.1",  "description": "Chronic obstructive pulmonary disease with acute exacerbation"},
            {"code": "J96.00", "description": "Acute respiratory failure, unspecified"},
            {"code": "R05.9",  "description": "Cough, unspecified"},
            {"code": "R06.00", "description": "Dyspnea, unspecified"},
            {"code": "R06.09", "description": "Shortness of breath"},
            {"code": "R09.02", "description": "Hypoxemia"},
            {"code": "J81.0",  "description": "Acute pulmonary oedema"},
            {"code": "R50.9",  "description": "Fever, unspecified"},
            {"code": "R50.81", "description": "Fever presenting with conditions classified elsewhere"},
            {"code": "A90",    "description": "Dengue fever"},
            {"code": "A91",    "description": "Dengue haemorrhagic fever"},
            {"code": "B50.9",  "description": "Plasmodium falciparum malaria, unspecified"},
            {"code": "A01.00", "description": "Typhoid fever, unspecified"},
            {"code": "A41.9",  "description": "Sepsis, unspecified organism"},
            {"code": "A41.51", "description": "Sepsis due to Escherichia coli"},
            # Cardiovascular
            {"code": "I10",    "description": "Essential (primary) hypertension"},
            {"code": "I11.9",  "description": "Hypertensive heart disease without heart failure"},
            {"code": "I50.9",  "description": "Heart failure, unspecified"},
            {"code": "I21.9",  "description": "Acute myocardial infarction, unspecified"},
            {"code": "I20.9",  "description": "Angina pectoris, unspecified"},
            {"code": "I48.91", "description": "Unspecified atrial fibrillation"},
            {"code": "I26.99", "description": "Other pulmonary embolism without acute cor pulmonale"},
            {"code": "I63.9",  "description": "Cerebral infarction, unspecified"},
            {"code": "I64",    "description": "Stroke, not specified as haemorrhage or infarction"},
            {"code": "R00.0",  "description": "Tachycardia, unspecified"},
            {"code": "R03.0",  "description": "Elevated blood-pressure reading"},
            # Diabetes / Endocrine
            {"code": "E11.9",  "description": "Type 2 diabetes mellitus without complications"},
            {"code": "E11.65", "description": "Type 2 diabetes mellitus with hyperglycaemia"},
            {"code": "E11.649","description": "Type 2 diabetes mellitus with hypoglycaemia without coma"},
            {"code": "E10.9",  "description": "Type 1 diabetes mellitus without complications"},
            {"code": "E13.10", "description": "Other specified diabetes mellitus with ketoacidosis without coma"},
            {"code": "E03.9",  "description": "Hypothyroidism, unspecified"},
            {"code": "E05.90", "description": "Thyrotoxicosis, unspecified, without thyrotoxic crisis"},
            {"code": "E66.9",  "description": "Obesity, unspecified"},
            # Renal
            {"code": "N18.9",  "description": "Chronic kidney disease, unspecified"},
            {"code": "N17.9",  "description": "Acute kidney failure, unspecified"},
            {"code": "N39.0",  "description": "Urinary tract infection, site not specified"},
            {"code": "R80.9",  "description": "Proteinuria, unspecified"},
            # Gastrointestinal
            {"code": "K21.0",  "description": "Gastro-oesophageal reflux disease with oesophagitis"},
            {"code": "K29.70", "description": "Gastritis, unspecified, without bleeding"},
            {"code": "K37",    "description": "Unspecified appendicitis"},
            {"code": "K92.1",  "description": "Melaena"},
            {"code": "R10.9",  "description": "Unspecified abdominal pain"},
            {"code": "R11.2",  "description": "Nausea with vomiting, unspecified"},
            {"code": "R19.7",  "description": "Diarrhoea, unspecified"},
            # Neurological
            {"code": "G40.909","description": "Epilepsy, unspecified, not intractable"},
            {"code": "G43.909","description": "Migraine, unspecified, not intractable"},
            {"code": "G03.9",  "description": "Meningitis, unspecified"},
            {"code": "R51.9",  "description": "Headache, unspecified"},
            {"code": "R41.3",  "description": "Other amnesia"},
            {"code": "R55",    "description": "Syncope and collapse"},
            # Musculoskeletal
            {"code": "M54.5",  "description": "Low back pain"},
            {"code": "M54.2",  "description": "Cervicalgia"},
            {"code": "M79.3",  "description": "Panniculitis, unspecified"},
            # Mental health
            {"code": "F32.9",  "description": "Major depressive disorder, single episode, unspecified"},
            {"code": "F41.1",  "description": "Generalised anxiety disorder"},
            {"code": "F20.9",  "description": "Schizophrenia, unspecified"},
            # Anaemia
            {"code": "D64.9",  "description": "Anaemia, unspecified"},
            {"code": "D50.9",  "description": "Iron deficiency anaemia, unspecified"},
            # General / Symptoms
            {"code": "R53.83", "description": "Other fatigue"},
            {"code": "R63.0",  "description": "Anorexia"},
            {"code": "R63.4",  "description": "Abnormal weight loss"},
            {"code": "R73.09", "description": "Other abnormal glucose"},
            {"code": "R91.8",  "description": "Other nonspecific abnormal finding of lung field"},
            {"code": "Z87.891","description": "Personal history of other specified conditions"},
        ])

    def build(self, force: bool = False):
        """
        Builds the ChromaDB vector index from the ICD-10 DataFrame.
        This is called during FastAPI startup.
        """
        if self.is_built and not force:
            print(f"✅ ICD RAG ready ({self.col.count()} codes indexed)")
            return

        # Load or download data
        if os.path.exists(ICD_CACHE) and not force:
            df = pd.read_csv(ICD_CACHE, dtype=str)
            print(f"✅ Loaded ICD from cache ({len(df)} codes)")
        else:
            df = self._download_icd()
            df = df.dropna().drop_duplicates("code")
            df.to_csv(ICD_CACHE, index=False)

        df["text"] = df["code"] + " " + df["description"]
        total = len(df)
        print(f"Indexing {total} ICD codes into ChromaDB...")

        BATCH = 512
        for start in tqdm(range(0, total, BATCH), desc="ICD index"):
            chunk = df.iloc[start:start+BATCH]
            embs  = self._embed(chunk["text"].tolist())
            self.col.upsert(
                ids=[f"icd_{start+i}" for i in range(len(chunk))],
                documents=chunk["text"].tolist(),
                metadatas=chunk[["code","description"]].to_dict("records"),
                embeddings=embs.tolist()
            )

        print(f"✅ ICD RAG built: {self.col.count()} codes")

    def search(self, query: str, top_k: int = 5, threshold: float = 0.8) -> list:
        """
        Semantic search over ICD-10 codes.
        threshold: cosine distance threshold (lower = stricter).
        """
        if not self.is_built:
            # Auto-build instead of raising — safer for pipeline use
            print("⚠️ ICD RAG not built — building now...")
            self.build()

        count = self.col.count()
        if count == 0:
            return []

        n = min(top_k, count)   # never request more than what's indexed
        q_emb   = self._embed_query(query)
        results = self.col.query(
            query_embeddings=[q_emb],
            n_results=n,
            include=["metadatas", "distances"]
        )
        out = []
        for i, dist in enumerate(results["distances"][0]):
            if dist > threshold:
                continue
            meta = results["metadatas"][0][i]
            conf = round((1 - dist) * 100, 1)
            out.append({
                "code":             meta["code"],
                "description":      meta["description"],
                "distance":         round(dist, 4),
                "confidence_pct":   conf,
                "confidence_label": "HIGH" if conf > 80 else "MODERATE" if conf > 60 else "LOW",
                "score_meaning": (
                    f"Semantic similarity {conf:.1f}%: "
                    + ("Excellent match — this ICD code closely describes the clinical finding."
                       if conf > 80 else
                       "Good match — this code is likely relevant to the clinical finding."
                       if conf > 65 else
                       "Moderate match — possible code, verify clinically.")
                ),
                "source": "ICD-10 RAG (BGE semantic search)"
            })
        return out

# ─────────────────────────────────────────────────────────────
# Global RAG Instance
# ─────────────────────────────────────────────────────────────
# This instance is imported by reasoning.py and main.py
icd_rag = ICD10RAG()