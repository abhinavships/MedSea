"""
Optimized audio transcription using preloaded Whisper.
"""
import os
import tempfile
import asyncio
from pathlib import Path

from core_ml.model_loader import ModelRegistry

class AudioEngine:
    """
    Audio transcription using preloaded Whisper model.
    Supports both file paths and raw bytes.
    """
    
    def __init__(self):
        self.registry = ModelRegistry()
    
    async def transcribe_bytes(self, audio_bytes: bytes) -> str:
        """Transcribe audio from raw bytes."""
        # Write to temp file (Whisper requires file path)
        with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as f:
            f.write(audio_bytes)
            temp_path = f.name
        
        try:
            # Run transcription in thread pool
            loop = asyncio.get_event_loop()
            transcript = await loop.run_in_executor(
                None,
                self.registry.transcribe,
                temp_path
            )
            return transcript
        finally:
            # Cleanup temp file
            try:
                os.unlink(temp_path)
            except Exception:
                pass
    
    def transcribe_file(self, audio_path: str) -> str:
        """Transcribe audio from file path."""
        return self.registry.transcribe(audio_path)


def transcribe_audio(audio_bytes: bytes) -> str:
    """Sync wrapper for backwards compatibility."""
    engine = AudioEngine()
    import asyncio
    return asyncio.get_event_loop().run_until_complete(
        engine.transcribe_bytes(audio_bytes)
    )