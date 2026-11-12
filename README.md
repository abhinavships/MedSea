# 🌊 MedSea — AI-Powered Medical Consultation Platform

<div align="center">

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?style=flat-square&logo=fastapi)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker)


**[Live client demo →](https://abhinavships.github.io/MedSea/)**

</div>

A clinician records a consultation; MedSea transcribes it, pulls out symptoms, medications and diagnoses, and drafts a SOAP note for the clinician to review and sign off. Three services: a React client, an Express gateway with PostgreSQL, and a FastAPI ML worker running Whisper, ScispaCy and a ChromaDB-backed retrieval step for ICD-10 and HPO matching.

> The live link serves the client only (GitHub Pages). Sign-in, records and audio processing need the gateway and ML worker running, see Quick Start.

---

## 📋 Architecture

```
┌─────────────┐    ┌─────────────────┐    ┌──────────────────┐
│   Client    │    │    Gateway      │    │   ML Worker      │
│  (React +   │◄──►│  (Express.js)   │◄──►│  (FastAPI)       │
│   Vite)     │    │   Port 8080     │    │   Port 8000      │
└─────────────┘    └────────┬────────┘    └──────────────────┘
                            │                       │
                   ┌────────▼────────┐    ┌─────────▼────────┐
                   │  PostgreSQL     │    │  ML Models       │
                   │  (Users, EMR)   │    │  Whisper,        |
                   |                 |    |  ScispaCy        │
                   │  Port 5434      │    │  ChromaDB, HPO   |
                   └─────────────────┘    └──────────────────┘
```

### Services

| Service | Stack | Port | Description |
|---------|-------|------|-------------|
| **Client** | React 18, Vite, TailwindCSS, Framer Motion | 5173 | Patient & clinician dashboards, consultation UI |
| **Gateway** | Express.js, PostgreSQL, JWT, Multer | 8080 | REST API, auth, file upload, DB operations |
| **ML Worker** | FastAPI, Whisper, ScispaCy, ChromaDB | 8000 | Audio transcription, NER, SOAP note generation |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.10+
- Docker & Docker Compose (for PostgreSQL)
- npm

### 1. Clone & Install

```bash
git clone git@github.com:abhinavships/MedSea.git
cd MedSea

# Client
cd client && npm install && cd ..

# Gateway
cd gateway && npm install && cd ..

# ML Worker (optional — requires heavy ML deps)
cd ml_worker && pip install -r requirements.txt && cd ..
```

### 2. Database Setup

```bash
cd gateway
docker compose up -d   # Starts PostgreSQL on port 5434
```

### 3. Configure Environment

```bash
cd gateway
cp .env.example .env.local
# Edit .env.local with your values (DB creds, JWT secret, etc.)
```

### 4. Run

```bash
# Terminal 1 — Gateway
cd gateway && npm run dev

# Terminal 2 — Client
cd client && npm run dev

# Terminal 3 — ML Worker (optional)
cd ml_worker && uvicorn main:app --host 0.0.0.0 --port 8000
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🔑 Key Features

- **🎤 Voice Recording** — Real-time audio capture during consultations
- **🧠 AI Transcription** — Whisper-powered speech-to-text
- **🔬 Medical NER** — ScispaCy entity extraction (symptoms, medications, diseases)
- **📋 Automated SOAP Notes** — AI-generated clinical documentation
- **🔍 Clinical Reasoning** — HPO knowledge graph + ICD-10 code matching
- **👨‍⚕️ Role-Based Access** — Patient, Clinician, and Admin dashboards
- **🔐 JWT Authentication** — Secure token-based auth
- **☁️ GCP Integration** — Cloud Storage for audio, Cloud SQL for data

---

## 📁 Project Structure

```
MedSea/
├── client/               # React frontend (Vite + TailwindCSS)
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── context/      # React context providers (Auth, Patient, etc.)
│   │   ├── hooks/        # Custom React hooks
│   │   ├── pages/        # Page components (admin, auth, clinician, patient)
│   │   ├── routers/      # React Router configuration
│   │   ├── services/     # API service layer (axios)
│   │   └── styles/       # Global CSS + TailwindCSS
│   └── vite.config.js
│
├── gateway/              # Express.js backend
│   ├── src/
│   │   ├── config/       # Database configuration
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/    # Auth middleware
│   │   ├── models/       # Database models (PostgreSQL)
│   │   ├── routes/       # Express route definitions
│   │   ├── services/     # Business logic (auth, ML, storage)
│   │   └── utils/        # JWT, password hashing
│   ├── init/             # SQL schema
│   └── docker-compose.yml
│
└── ml_worker/            # FastAPI ML service
    ├── api/              # API endpoints & schemas
    ├── core_ml/          # ML modules (audio, NER, RAG, reasoning)
    └── data/             # ICD-10 codes CSV
```

---

## 🛡️ API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user profile |

### Consultations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/consultation/start` | Start consultation (clinician) |
| POST | `/api/consultation/self-start` | Self-consultation (patient) |
| GET | `/api/consultation` | List my consultations |
| POST | `/api/consultation/:id/upload-audio` | Upload & process audio |

### Medical Records
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/medical-record/:id` | Get medical record |
| POST | `/api/medical-record/:id/sign-off` | Clinician sign-off |

---

## 🏁 Context

Built for Cavista Hackathon 2026.
