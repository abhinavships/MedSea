import os
import warnings
from faster_whisper import WhisperModel

# Suppress warnings for cleaner logs
warnings.filterwarnings("ignore")

# Global variable to hold the model in memory (Singleton pattern)
_model = None

def init_whisper():
    """
    Initializes the Faster-Whisper model.
    This should be called exactly once during the FastAPI lifespan startup.
    Uses the 'tiny' model on CPU with int8 quantization for high performance without a GPU.
    """
    global _model
    if _model is None:
        print("Loading Faster-Whisper model (tiny, int8)...")
        _model = WhisperModel(
            model_size_or_path="tiny",
            device="cpu",
            compute_type="int8"
        )
        print("✅ Faster-Whisper model loaded successfully.")

def transcribe_audio(audio_path: str) -> str:
    """
    Transcribes the given audio file using the pre-loaded Whisper model.
    
    Args:
        audio_path (str): The local file path to the temporary audio file.
        
    Returns:
        str: The full transcribed text.
    """
    global _model
    
    # Failsafe in case the endpoint is hit before the model is loaded
    if _model is None:
        raise RuntimeError("Whisper model is not initialized. Ensure init_whisper() ran on startup.")
        
    if not os.path.exists(audio_path):
        raise FileNotFoundError(f"Audio file not found at path: {audio_path}")

    # Transcribe the audio
    # `segments` is a generator, so we iterate through it to extract the text
    segments, info = _model.transcribe(audio_path)
    
    # Concatenate text from all segments efficiently
    full_text = " ".join([segment.text.strip() for segment in segments])
    
    return full_text.strip()