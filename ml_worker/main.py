import os
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from core_ml.model_loader import ModelRegistry
from core_ml.config import settings
from api.endpoints import router

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Preload ALL models at startup - this is the key optimization.
    Models load once, stay in memory, serve thousands of requests.
    """
    
    registry = ModelRegistry()
    
    await registry.initialize_all()
    
    print("ML Worker ready - all models preloaded")
    print(f"Memory usage: {registry.get_memory_usage()}")
    
    yield
    
    registry.cleanup()

app = FastAPI(
    title="Ambient Clinical Intelligence ML Worker",
    description="Optimized FastAPI backend for real-time clinical documentation",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8080,
        workers=1,  # Single worker to share model memory
        reload=False  # Disable reload in production
    )