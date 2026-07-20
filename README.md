# Lumina AI

> **Autonomous Document Knowledge Platform & Masterclass Synthesis Engine**

Lumina AI is an enterprise-grade AI Operating System monorepo built with **FastAPI** (Backend) and **React 18 + Vite + TypeScript + Tailwind CSS** (Frontend). It transforms raw unstructured PDFs, textbooks, whitepapers, and developer documentation into structured, interactive masterclasses featuring active recall quiz modules, 3D flip card decks, grounded RAG Q&A assistants, and granular learning telemetry.

---

## 🌟 Key Platform Features

### ⚡ Autonomous Multi-Agent Synthesis Pipeline
- **LangGraph Directed Graph**: Orchestrates multi-step LLM workflows including document extraction, outline planning, batched lesson generation, and active recall evaluation.
- **Multi-LLM Provider Failover**: Dynamically routes prompts between Google Gemini 2.0 Flash / Pro and Groq Llama-3, featuring automatic exponential backoff retry and rate-limit tracking.
- **Background Job Execution & Coalescing**: Uses an asynchronous background job manager with single-flight request deduplication to prevent duplicate generation requests.

### 📖 Editorial Course Reader Canvas ("Notion x Linear")
- **Linear-Style Syllabus Tree Navigation**: Collapsible hierarchical chapter and lesson navigation sidebar.
- **Notion-Style Editorial Canvas**: High-readability typography, wide margins, formatted markdown rendering, and LaTeX math formulas.
- **Inline Active Recall & Notes**: Select text for instant AI explanation, pin inline study notes, and bookmark critical modules.

### 🧠 Interactive Active Recall Engine
- **3D Flip Card Decks**: Interactive flashcard decks for rapid memory consolidation.
- **Module Quiz Assessments**: Inline multiple-choice quizzes with real-time scoring, explanations, and mastery status updates.
- **Personal Knowledge Graphs**: Automatic concept map generation visualizing relationships between subjects.

### 🔍 Grounded Document RAG Engine
- **FAISS Vector Embeddings**: In-memory vector store powered by HuggingFace sentence transformers for sub-second similarity search.
- **Context-Grounded Q&A Chat**: Token-streamed AI workspace assistant strictly constrained to uploaded document context.

### 📊 Learning Telemetry & Analytics
- **Retention Velocity & Streaks**: Focus counters, daily streak tracking, recall accuracy scores, and module completion rates.
- **AI Learning Insights**: Automated feedback on strong topics and areas requiring active recall revision.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Client ["Frontend (React 18 + Vite + TS)"]
        UI["Midnight OS UI (Tailwind + Framer Motion)"]
        State["Zustand Auth & Local Storage"]
        Reader["Editorial Course Reader"]
        Studio["Workspace Synthesis Studio"]
        Telemetry["Learning Telemetry Dashboard"]
    end

    subgraph API ["Backend API (FastAPI)"]
        Router["REST Routers (Auth, Docs, Jobs, Courses, Chat)"]
        JobMgr["Async Job Queue & Single-Flight Coalescer"]
        RouterLLM["Multi-LLM Rate-Limit Router"]
    end

    subgraph Processing ["AI Synthesis & RAG Pipelines"]
        Parser["PyPDF Document Parser"]
        LangGraph["LangGraph Course Generation Graph"]
        FAISS["FAISS Vector Store (HuggingFace Embeddings)"]
    end

    subgraph LLMs ["External LLM Providers"]
        Gemini["Google Gemini 2.0 Flash / Pro"]
        Groq["Groq Llama-3 70B"]
    end

    subgraph Database ["Persistence Layer"]
        DB[(PostgreSQL / SQLite via Async SQLAlchemy)]
    end

    UI <--> Router
    Studio --> Router
    Reader --> Router
    Telemetry --> Router

    Router --> DB
    Router --> JobMgr
    JobMgr --> LangGraph
    
    Parser --> FAISS
    LangGraph --> RouterLLM
    FAISS --> RouterLLM
    
    RouterLLM <--> Gemini
    RouterLLM <--> Groq
```

---

## 🛠️ Tech Stack Overview

| Layer | Technologies & Frameworks |
|---|---|
| **Backend Core** | Python 3.10+, FastAPI, AsyncIO, Uvicorn |
| **LLM Orchestration** | LangGraph, LangChain, Google Gemini 2.0, Groq API |
| **Vector Store & RAG** | FAISS (Facebook AI Similarity Search), HuggingFace Embeddings, PyPDF |
| **Database & ORM** | PostgreSQL / SQLite, SQLAlchemy 2.0 (AsyncIO), Alembic, Asyncpg |
| **Frontend Framework** | React 18, Vite, TypeScript |
| **Styling & UI** | Tailwind CSS, Lucide React, Framer Motion, Radix UI Primitives |
| **State & Navigation** | Zustand, React Router DOM v6, Axios |
| **Typography & Math** | Inter, JetBrains Mono, React Markdown, KaTeX |

---

## 📁 Repository Directory Structure

```
.
├── backend/                        # FastAPI Backend Application
│   ├── app/
│   │   ├── agents/                 # LangGraph course generation graph & nodes
│   │   │   ├── graph.py            # Main LangGraph pipeline definition
│   │   │   └── nodes/              # Parser, Planner, Writer, & Quiz nodes
│   │   ├── api/                    # REST API endpoints & routers
│   │   │   ├── auth.py             # User sign-in, registration, & JWT tokens
│   │   │   ├── chat.py             # Contextual document RAG Q&A chat
│   │   │   ├── courses.py          # Course retrieval, filtering, & delete operations
│   │   │   ├── dashboard.py        # Workspace overview telemetry
│   │   │   ├── documents.py        # PDF upload, parsing, & vector indexing
│   │   │   ├── flashcards.py       # Flashcard deck generation & fetching
│   │   │   ├── jobs.py             # Asynchronous course generation job status
│   │   │   ├── mindmap.py          # Knowledge graph concept structure
│   │   │   ├── progress.py         # Reading progress & streak tracking
│   │   │   ├── quiz.py             # Quiz scoring & evaluation
│   │   │   └── search.py           # Universal search endpoint
│   │   ├── core/                   # System config, security, & database engine
│   │   ├── models/                 # SQLAlchemy ORM schemas
│   │   ├── schemas/                # Pydantic data validation contracts
│   │   ├── services/               # Services (LLM Router, Job Manager, Vector Store)
│   │   └── main.py                 # FastAPI entrypoint, CORS, & schema synchronizer
│   ├── scripts/                    # Production benchmarks & load testing scripts
│   │   ├── benchmark.py            # End-to-end latency & token usage benchmark
│   │   └── load_test.py            # High-concurrency load testing utility
│   ├── uploads/                    # Uploaded document storage
│   ├── BENCHMARK_REPORT.md         # Production LLM performance metrics
│   ├── requirements.txt            # Python dependencies
│   └── .env.example                # Backend environment template
│
├── frontend/                       # React 18 + Vite Frontend Application
│   ├── src/
│   │   ├── api/                    # Axios client instances & API methods
│   │   ├── components/             # Reusable UI components
│   │   │   ├── ui/                 # UI primitives (Buttons, Cards, Badges, Modals)
│   │   │   ├── AppLayout.tsx       # System navigation & header frame
│   │   │   ├── ChatPanel.tsx       # Floating RAG assistant panel
│   │   │   ├── CommandPalette.tsx  # Quick search modal (Cmd+K)
│   │   │   └── UploadDialog.tsx    # PDF dropzone & processing status modal
│   │   ├── pages/                  # Application view routes
│   │   │   ├── AnalyticsPage.tsx   # Learning Telemetry dashboard
│   │   │   ├── CourseViewerPage.tsx# Notion-style interactive course reader
│   │   │   ├── DashboardPage.tsx   # Main user workspace overview
│   │   │   ├── LandingPage.tsx     # Public landing page & product showcase
│   │   │   ├── LibraryPage.tsx     # Document & course catalog
│   │   │   ├── LoginPage.tsx       # User login page
│   │   │   ├── SettingsPage.tsx    # Preferences & workspace config
│   │   │   ├── SignupPage.tsx      # User registration page
│   │   │   └── WorkspacePage.tsx   # Synthesis Studio route
│   │   ├── store/                  # Zustand global state (Auth, Persistence)
│   │   ├── types/                  # TypeScript interface definitions
│   │   ├── App.tsx                 # Client-side router configuration
│   │   └── index.css               # Design system tokens & utility classes
│   ├── package.json                # Frontend package dependencies
│   ├── vite.config.ts              # Vite configuration
│   └── .env.example                # Frontend environment template
│
├── run.sh                          # One-click startup script for both servers
└── README.md                       # Platform documentation
```

---

## 🚀 Quick Start Guide

> [!IMPORTANT]  
> **Security Notice**: Do **NOT** commit `.env` files containing actual API keys or secrets to GitHub or any version control system. The root `.gitignore` is pre-configured with rules (`**/.env`, `**/.env.*`) to prevent secret leakage. Only template files like `.env.example` should be committed.

### Prerequisites
- **Python**: 3.10 or higher
- **Node.js**: v18.0 or higher
- **API Keys**: At least one valid **Google Gemini API Key** or **Groq API Key**

---

### Option A: Unified Startup Script (Recommended)

Run the root execution script to launch both the FastAPI backend and Vite frontend simultaneously:

```bash
# 1. Clone repository
git clone https://github.com/your-username/lumina-ai.git
cd "course maker"

# 2. Make script executable and run
chmod +x run.sh
./run.sh
```

**Service URLs**:
- 🌐 **Frontend Application**: [http://localhost:5173](http://localhost:5173)
- ⚡ **Backend API**: [http://127.0.0.1:8005](http://127.0.0.1:8005)
- 📚 **Swagger API Documentation**: [http://127.0.0.1:8005/docs](http://127.0.0.1:8005/docs)
- ❤️ **Health Check**: [http://127.0.0.1:8005/health](http://127.0.0.1:8005/health)

---

### Option B: Manual Setup

#### 1. Backend Configuration (`/backend`)

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
```

Edit `backend/.env` with your API credentials:
```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/courseai
JWT_SECRET=supersecretjwtkeythatisatleast32characterslong12345
JWT_EXPIRE_MINUTES=1440
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
```

Start the FastAPI server:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8005 --reload
```

#### 2. Frontend Configuration (`/frontend`)

```bash
cd frontend

# Install packages
npm install

# Configure environment variables
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://127.0.0.1:8005
```

Start the Vite development server:
```bash
npm run dev
```

---

## 📡 REST API Reference

| Category | Method | Endpoint | Description |
|---|---|---|---|
| **Auth** | `POST` | `/auth/register` | Register a new learner account |
| **Auth** | `POST` | `/auth/login` | Authenticate and obtain JWT access token |
| **Auth** | `GET` | `/auth/me` | Fetch authenticated user profile |
| **Documents** | `POST` | `/documents/upload` | Upload PDF document & trigger vector embedding |
| **Documents** | `GET` | `/documents` | List uploaded user documents |
| **Jobs** | `POST` | `/jobs/generate` | Enqueue background course generation job |
| **Jobs** | `GET` | `/jobs/{job_id}` | Poll course synthesis job execution state |
| **Courses** | `GET` | `/courses` | Retrieve all synthesized courses |
| **Courses** | `GET` | `/courses/{course_id}` | Fetch full course details, chapters, and lessons |
| **Courses** | `DELETE`| `/courses/{course_id}` | Remove course and associated materials |
| **Chat / RAG**| `POST` | `/chat/message` | Query document vector store with streamed response |
| **Quiz** | `GET` | `/quiz/{course_id}` | Fetch module active recall quiz questions |
| **Quiz** | `POST` | `/quiz/submit` | Evaluate quiz responses and calculate score |
| **Flashcards**| `GET` | `/flashcards/{course_id}`| Retrieve 3D active recall flashcard decks |
| **Telemetry** | `GET` | `/dashboard/summary` | Fetch user learning time, recall accuracy & streaks |
| **Progress** | `POST` | `/progress/lesson` | Update lesson completion & update streak counter |

---

## 📈 System Benchmarks & Diagnostics

Lumina AI includes built-in stress testing tools to evaluate generation latency, memory consumption, token efficiency, and LLM API cost metrics.

### Run Benchmark Suite
```bash
cd backend
python scripts/benchmark.py
```
*Outputs detailed metrics to `backend/BENCHMARK_REPORT.md`.*

### Run Concurrency Load Test
```bash
cd backend
python scripts/load_test.py
```
*Simulates 10, 25, 50, and 100 concurrent requests against the job manager and deduplication pipeline.*

---

## 📄 License

This project is licensed under the **MIT License**.
Built with FastAPI, React, LangGraph, and Google Gemini 2.0.
