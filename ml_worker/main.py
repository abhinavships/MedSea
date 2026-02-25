from contextlib import asynccontextmanager
from fastapi import FastAPI
from api.endpoints import router

from core_ml.audio import init_whisper
from core_ml.ner import init_ner
from core_ml.hpo import hpo_kg
from core_ml.rag import icd_rag
from core_ml.reasoning import init_engine

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Initializing ML Models.")
    init_whisper()
    init_ner()
    
    print("Initializing RAG and Reasoning Engine...")
    icd_rag.build()
    init_engine()
    
    print("All systems ready!")
    yield

    print("Shutting down.")

app = FastAPI(
    title="SmartEMR API",
    description="Medical Audio to Text & Automated SOAP Note Generation",
    version="1.0.0",
    lifespan=lifespan
)

app.include_router(router, prefix="/api")