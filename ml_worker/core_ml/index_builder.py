"""
Build ChromaDB indexes from ICD-10 CSV and OpenFDA API.
Run once at deployment, indexes persist in volume.
"""
import asyncio
import requests
import pandas as pd
from pathlib import Path
from typing import Optional
from tqdm import tqdm

from core_ml.model_loader import ModelRegistry
from core_ml.config import settings

class IndexBuilder:
    """Build and populate ChromaDB indexes."""
    
    def __init__(self):
        self.registry = ModelRegistry()
    
    async def build_all(
        self,
        icd_csv_path: str = None,
        fda_limit: int = 500
    ):
        """Build both ICD and Drug indexes."""
        loop = asyncio.get_event_loop()
        
        # Build ICD index
        icd_path = icd_csv_path or str(settings.ICD_CSV_PATH)
        if Path(icd_path).exists():
            await loop.run_in_executor(None, self._build_icd, icd_path)
        else:
            print(f"ICD CSV not found at {icd_path}")
        
        # Build Drug index
        await loop.run_in_executor(None, self._build_drugs, fda_limit)
    
    def _build_icd(self, csv_path: str, batch_size: int = 512):
        """Build ICD-10 index from CSV."""
        col = self.registry.icd_collection
        
        if col.count() > 0:
            print(f" ICD index exists ({col.count()} codes)")
            return
        
        print(f"📚 Building ICD-10 index from {csv_path}...")
        
        df = pd.read_csv(csv_path, dtype=str).dropna().drop_duplicates()
        
        # Auto-detect columns
        code_col = next((c for c in df.columns if 'code' in c.lower()), df.columns[0])
        desc_col = next((c for c in df.columns if any(x in c.lower() for x in ['desc', 'name'])), df.columns[1])
        
        df = df[[code_col, desc_col]].rename(columns={code_col: 'code', desc_col: 'description'})
        df['code'] = df['code'].str.strip().str.upper()
        df['description'] = df['description'].str.strip()
        df['text'] = df['code'] + ' ' + df['description']
        
        total = len(df)
        print(f"   Indexing {total} ICD-10 codes...")
        
        for start in tqdm(range(0, total, batch_size), desc="ICD"):
            chunk = df.iloc[start:start + batch_size]
            texts = chunk['text'].tolist()
            embs = self.registry.encode(texts).tolist()
            ids = [f"icd_{start + i}" for i in range(len(chunk))]
            metas = chunk[['code', 'description']].to_dict(orient='records')
            
            col.upsert(ids=ids, documents=texts, metadatas=metas, embeddings=embs)
        
        print(f" ICD index built: {col.count()} entries")
    
    def _build_drugs(self, limit: int = 500, batch_size: int = 128):
        """Build drug index from OpenFDA API."""
        col = self.registry.drug_collection
        
        if col.count() > 0:
            print(f" Drug index exists ({col.count()} drugs)")
            return
        
        print(f" Building drug index from OpenFDA ({limit} records)...")
        
        # Fetch from FDA
        records = self._fetch_fda(limit)
        if not records:
            print("No drug records fetched")
            return
        
        # Parse records
        parsed = []
        for rec in records:
            data = self._parse_fda_record(rec)
            if data:
                parsed.append(data)
        
        df = pd.DataFrame(parsed).drop_duplicates(subset=['id'])
        print(f"   Indexing {len(df)} drug records...")
        
        for start in tqdm(range(0, len(df), batch_size), desc="Drugs"):
            chunk = df.iloc[start:start + batch_size]
            texts = chunk['text'].tolist()
            embs = self.registry.encode(texts).tolist()
            ids = chunk['id'].astype(str).tolist()
            metas = [{
                'generic': row['generic'],
                'brand': row['brand'],
                'indications': row['indications'],
                'warnings': row.get('warnings', '')
            } for _, row in chunk.iterrows()]
            
            col.upsert(ids=ids, documents=texts, metadatas=metas, embeddings=embs)
        
        print(f" Drug index built: {col.count()} entries")
    
    def _fetch_fda(self, limit: int) -> list:
        """Fetch drug labels from OpenFDA."""
        url = "https://api.fda.gov/drug/label.json"
        records = []
        
        for skip in range(0, limit, 100):
            try:
                resp = requests.get(url, params={'limit': 100, 'skip': skip}, timeout=15)
                if resp.status_code == 200:
                    records.extend(resp.json().get('results', []))
                elif resp.status_code == 404:
                    break
            except Exception as e:
                print(f"FDA fetch error: {e}")
                continue
        
        return records
    
    def _parse_fda_record(self, rec: dict) -> Optional[dict]:
        """Parse FDA record into indexable format."""
        openfda = rec.get('openfda', {})
        generic = ', '.join(openfda.get('generic_name', []) or openfda.get('substance_name', [])).strip()
        brand = ', '.join(openfda.get('brand_name', [])).strip()
        indications = ' '.join(rec.get('indications_and_usage', []))[:1000].strip()
        warnings = ' '.join(rec.get('warnings', []))[:500].strip()
        
        if not (generic or brand) or not indications:
            return None
        
        return {
            'id': rec.get('set_id') or rec.get('spl_id') or f"fda_{hash(generic + brand)}",
            'generic': generic,
            'brand': brand,
            'indications': indications,
            'warnings': warnings,
            'text': f"{generic or brand} indicated for: {indications}"
        }