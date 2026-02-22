# Use a high-performance CUDA base
FROM pytorch/pytorch:2.1.2-cuda12.1-cudnn8-runtime

# 1. System setup
ENV DEBIAN_FRONTEND=noninteractive \
    PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app \
    HF_HOME=/app/models/huggingface \
    TORCH_HOME=/app/models/torch \
    XDG_CACHE_HOME=/app/models/cache

    RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    build-essential \
    pkg-config \
    libavcodec-dev \
    libavformat-dev \
    libavdevice-dev \
    libavutil-dev \
    libavfilter-dev \
    libswscale-dev \
    libswresample-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .

RUN sed -i '/torch/d' requirements.txt && \
    sed -i '/nvidia/d' requirements.txt && \
    sed -i '/triton/d' requirements.txt && \
    pip install --no-cache-dir -r requirements.txt

RUN python3 -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('BAAI/bge-small-en-v1.5')" && \
    python3 -c "from transformers import pipeline; pipeline('ner', model='d4data/biomedical-ner-all')" && \
    python3 -c "from faster_whisper import WhisperModel; WhisperModel('tiny', device='cpu')"

COPY . .

RUN mkdir -p /app/data

EXPOSE 8080

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080", "--workers", "1"]