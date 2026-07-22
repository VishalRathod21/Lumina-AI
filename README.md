# ⚡ Lumina AI

> **Autonomous Document Knowledge Platform & Masterclass Synthesis Engine**

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React 18](https://img.shields.io/badge/React-18.2+-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2+-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4+-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![LangGraph](https://img.shields.io/badge/LangGraph-Multi--Agent-FF6F61?style=flat-square)](https://www.langchain.com/langgraph)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python)](https://www.python.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

**Lumina AI** is an enterprise-grade AI Operating System monorepo built with **FastAPI** (Backend) and **React 18 + Vite + TypeScript + Tailwind CSS** (Frontend). It transforms raw unstructured PDFs, textbooks, whitepapers, and developer documentation into structured, interactive masterclasses featuring active recall quiz modules, 3D flip card decks, grounded RAG Q&A study assistants, interactive concept mind maps, and granular learning telemetry.

---

## 📋 Table of Contents

- [🌟 Key Platform Features](#-key-platform-features)
- [🏗️ System Architecture & Directed Graph](#️-system-architecture--directed-graph)
- [💻 Midnight Command Design System & UI](#-midnight-command-design-system--ui)
- [📁 Repository Directory Structure](#-repository-directory-structure)
- [⚡ Quick Start Guide](#-quick-start-guide)
  - [Option A: Unified Startup Script (Recommended)](#option-a-unified-startup-script-recommended)
  - [Option B: Manual Local Setup](#option-b-manual-local-setup)
- [🐳 Docker & Containerization](#-docker--containerization)
- [🧪 Automated Testing Suite (Pytest)](#-automated-testing-suite-pytest)
- [🛡️ Production Hardening & Observability](#️-production-hardening--observability)
- [📡 REST API Endpoints Reference](#-rest-api-endpoints-reference)
- [📄 License](#-license)

---

## 🌟 Key Platform Features

### ⚡ Autonomous Multi-Agent Synthesis Engine
- **LangGraph Directed Graph Orchestration**: Multi-stage agent state machine (`Planner` $\rightarrow$ `Outline` $\rightarrow$ `Content Writer` $\rightarrow$ `Critic`) that ingests document text, constructs pedagogical curricula, drafts chapter outlines, generates batched Markdown lesson modules, and refines prose.
- **Multi-LLM Failover & Rate-Limit Router**: Dynamically balances prompt loads across **Google Gemini 2.0 (Flash/Pro)** and **Groq Llama-3 70B** with automatic exponential backoff, rate-limit tracking, and fallback provider routing.
- **Background Job Execution & Request Coalescing**: Non-blocking async background job queue (`job_queue.py`) with single-flight request deduplication (`deduplicator.py`) preventing duplicate generation runs.
- **Prompt-Response Caching**: In-memory and SQLite-backed response caching (`llm_cache.db`) reducing latency and API costs for repetitive LLM tasks.

### 📖 Notion x Linear Style Editorial Course Reader
- **Linear-Style Syllabus Tree**: Collapsible hierarchical chapter and lesson navigation sidebar with visual progress tracking per chapter.
- **Notion-Style Editorial Canvas**: High-readability typography, wide margins, formatted Markdown rendering, code syntax highlighting, and LaTeX math formulas.
- **Grounded AI Study Copilot Drawer**: Inline RAG assistant side panel constrained to document content for instant contextual clarification.

### 🧠 Active Recall & Knowledge Graph Tools
- **3D Flip Card Decks (`FlashcardDeck.tsx`)**: Chapter-level active recall flashcards with Framer Motion 3D `rotateY` card flip animations, keyboard navigation (`Space`/`Arrows`/`Esc`), and thin accent progress tracking.
- **Multi-Format Quiz Assessments (`QuizModal.tsx`)**: Interactive chapter quizzes supporting Multiple Choice (MCQ), True/False, and Short Answer question types with scoring breakdowns and correctness indicators.
- **Interactive Concept Maps (`MindmapPage.tsx`)**: Interactive concept dependency mind maps powered by **ReactFlow**, visualizing relationships between chapters, core topics, and cross-chapter dependencies.
- **Universal Command Palette (`CommandPalette.tsx`)**: Global `Cmd+K` / `Ctrl+K` search modal with 350ms debounced execution, course-grouped results, and snippet keyword match highlighting.

### 📊 Learning Telemetry & Analytics
- **Learning Velocity & Streaks**: Daily study streak counters, active focus timers, module completion rates, and recall accuracy percentages.
- **Personal Memory Repository (`MemoryPage.tsx`)**: Centralized repository of pinned study notes, bookmarked lessons, and key takeaways.

---

## 🏗️ System Architecture & Directed Graph

```mermaid
graph TD
    subgraph Client ["Frontend (React 18 + Vite + TS)"]
        UI["Midnight OS UI (Tailwind + Framer Motion)"]
        Auth["Zustand Auth Store"]
        Reader["Editorial Course Reader"]
        Mindmap["ReactFlow Knowledge Map"]
        Palette["Command Palette (Cmd+K)"]
    end

    subgraph API ["Backend API (FastAPI)"]
        Router["REST Routers (Auth, Docs, Jobs, Courses, Chat, Quiz)"]
        RateLimiter["SlowAPI Rate Limiter"]
        JobMgr["Async Job Queue & Coalescer"]
        RouterLLM["Multi-LLM Provider Router"]
    end

    subgraph LangGraphEngine ["LangGraph Multi-Agent Pipeline"]
        Planner["Planner Agent"]
        Outline["Outline Agent"]
        Writer["Content Writer Agent"]
        Critic["Critic Agent"]
    end

    subgraph RAG ["Vector RAG & Search Engine"]
        Parser["PyPDF Document Parser"]
        FAISS["FAISS Vector Index"]
        Hybrid["Hybrid Search (BM25 + Dense Embeddings)"]
    end

    subgraph External ["External LLM Providers"]
        Gemini["Google Gemini 2.0 Flash / Pro"]
        Groq["Groq Llama-3 70B"]
    end

    subgraph Storage ["Persistence Layer"]
        DB[(PostgreSQL / SQLite via Async SQLAlchemy)]
        Uploads["PDF File Storage"]
    end

    UI <--> Router
    Reader <--> Router
    Mindmap <--> Router
    Palette <--> Router

    Router --> RateLimiter
    Router --> DB
    Router --> JobMgr
    JobMgr --> LangGraphEngine

    Planner --> Outline --> Writer --> Critic
    Writer --> RouterLLM
    Critic --> RouterLLM

    Parser --> Uploads
    Parser --> FAISS
    FAISS --> Hybrid
    Hybrid --> RouterLLM

    RouterLLM <--> Gemini
    RouterLLM <--> Groq
```

---

## 💻 Midnight Command Design System & UI

The frontend is styled with Lumina's **"Command" Technical Aesthetic**:
- **Palette**: Near-monochrome base (`--bg: #000000`, `--surface: #0D0D0E`, `--surface-2: #141416`, `--text-primary: #FAFAFA`, `--text-secondary: #8E8E93`) with a signature neon orange accent (`--accent: #FF5A3C`).
- **Typography**: `Inter Tight` for display headings, `Inter` for reading text, and `JetBrains Mono` for code snippets, pills, badges, and metadata labels.
- **Primitives**: `.bento-card`, `.mono-label`, `.kbd`, `.pill`, `.btn-primary`, `.btn-outline`, `.btn-ghost`.

---

## 📁 Repository Directory Structure

```
course maker/
├── backend/                        # FastAPI Python Backend
│   ├── app/
│   │   ├── agents/                 # LangGraph Multi-Agent Workflows
│   │   │   ├── chat_agents.py      # Grounded RAG Q&A agents
│   │   │   ├── chat_graph.py       # RAG conversation graph
│   │   │   ├── content_writer_agent.py # Batched lesson writer
│   │   │   ├── critic_agent.py     # Content review & refinement agent
│   │   │   ├── graph.py            # Main course synthesis LangGraph entrypoint
│   │   │   ├── outline_agent.py    # Chapter outline planner
│   │   │   └── planner_agent.py    # Master curriculum planner
│   │   ├── api/                    # REST Endpoint Routers
│   │   │   ├── auth.py             # Signup, login, & JWT tokens
│   │   │   ├── chat.py             # Grounded RAG chat & history
│   │   │   ├── courses.py          # Course retrieval & deletion
│   │   │   ├── dashboard.py        # Telemetry metrics summary
│   │   │   ├── documents.py        # PDF upload & vector indexing
│   │   │   ├── flashcards.py       # Flashcard deck generation
│   │   │   ├── jobs.py             # Course generation job polling
│   │   │   ├── mindmap.py          # ReactFlow mind map concept structure
│   │   │   ├── progress.py         # Reading progress & streaks
│   │   │   ├── quiz.py             # Quiz generation & scoring
│   │   │   └── search.py           # Universal search endpoint
│   │   ├── core/                   # Configuration, Security & Logging
│   │   │   ├── config.py           # Pydantic environment settings
│   │   │   ├── database.py         # Async SQLAlchemy engine & sessions
│   │   │   └── logging.py          # Structured JSON log formatter
│   │   ├── models/                 # SQLAlchemy ORM Database Schemas
│   │   │   ├── base.py             # Declarative Base
│   │   │   ├── course.py           # Course, Chapter, & Lesson models
│   │   │   ├── document.py         # Document upload model
│   │   │   ├── progress.py         # Progress & completion model
│   │   │   ├── quiz.py             # Quiz attempt model
│   │   │   └── user.py             # User account model
│   │   ├── schemas/                # Pydantic Request/Response Contracts
│   │   ├── services/               # Core Application Services
│   │   │   ├── bm25_service.py     # BM25 lexical keyword search
│   │   │   ├── cache_service.py    # SQLite/memory LLM prompt cache
│   │   │   ├── course_generator.py # Synthesis service wrapper
│   │   │   ├── dashboard_service.py# Telemetry & streak analytics
│   │   │   ├── deduplicator.py     # Single-flight request coalescer
│   │   │   ├── flashcard_generator.py # LLM flashcard builder
│   │   │   ├── hybrid_search.py    # Combined FAISS + BM25 search
│   │   │   ├── job_queue.py        # Async background job queue
│   │   │   ├── llm_client.py       # Gemini & Groq SDK wrappers
│   │   │   ├── llm_router.py       # Failover, rate-limiting & metrics router
│   │   │   ├── mindmap_generator.py# Concept graph generator
│   │   │   ├── pdf_service.py      # PyMuPDF text extraction
│   │   │   └── vector_store.py     # FAISS vector store service
│   │   └── main.py                 # FastAPI application, middleware & lifespan
│   ├── tests/                      # Automated Pytest Test Suite
│   │   ├── conftest.py             # Test DB fixture, client, & LLM mocks
│   │   ├── test_auth.py            # Authentication & JWT test cases
│   │   ├── test_documents.py       # Document upload & validation tests
│   │   ├── test_progress.py        # Lesson progress tracking tests
│   │   └── test_quiz.py            # Quiz generation & scoring tests
│   ├── Dockerfile                  # Production backend container spec
│   ├── pytest.ini                  # Pytest configuration
│   └── requirements.txt            # Python dependencies
│
├── frontend/                       # React 18 + Vite Frontend
│   ├── src/
│   │   ├── api/                    # Axios API client modules
│   │   ├── components/             # Reusable Visual UI Components
│   │   │   ├── CommandPalette.tsx  # Global Cmd+K search overlay
│   │   │   ├── ErrorBoundary.tsx   # React error boundary fallback
│   │   │   ├── FlashcardDeck.tsx   # 3D active recall flashcards modal
│   │   │   ├── LandingNavbar.tsx   # Marketing nav variant
│   │   │   ├── Navbar.tsx          # Main shared auth-aware navbar
│   │   │   └── QuizModal.tsx       # Interactive assessment modal
│   │   ├── pages/                  # Application Route Pages
│   │   │   ├── AnalyticsPage.tsx   # Telemetry & streak dashboard
│   │   │   ├── CourseReaderPage.tsx# Notion-style editorial reader
│   │   │   ├── DashboardPage.tsx   # User workspace dashboard
│   │   │   ├── LandingPage.tsx     # Public marketing landing page
│   │   │   ├── LibraryPage.tsx     # Course & document catalog
│   │   │   ├── LoginPage.tsx       # User login view
│   │   │   ├── MemoryPage.tsx      # Personal knowledge repository
│   │   │   ├── MindmapPage.tsx     # ReactFlow interactive mind map
│   │   │   ├── SettingsPage.tsx    # Workspace settings
│   │   │   ├── SignupPage.tsx      # User registration view
│   │   │   ├── TutorPage.tsx       # Grounded RAG Q&A workspace
│   │   │   └── WorkspacePage.tsx   # PDF upload & synthesis studio
│   │   ├── store/                  # Zustand state management
│   │   ├── types/                  # TypeScript interface definitions
│   │   ├── App.tsx                 # React Router DOM configuration
│   │   └── index.css               # Design tokens & utility classes
│   ├── Dockerfile                  # Multi-stage production Nginx container
│   ├── nginx.conf                  # Nginx SPA fallback & API proxy config
│   └── package.json                # Frontend NPM packages
│
├── docker-compose.yml              # Multi-container Compose orchestration
├── docker-compose.override.yml.example # Local dev environment template
├── run.sh                          # One-click dual-server launch script
└── README.md                       # Master platform documentation
```

---

## ⚡ Quick Start Guide

### Prerequisites
- **Python**: v3.10, v3.11, or v3.13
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

The script automatically:
- Checks Python/Node environments and frees occupied ports (`8005` and `5173`).
- Launches FastAPI backend at `http://127.0.0.1:8005`.
- Launches Vite frontend at `http://localhost:5173`.
- Handles clean process shutdown upon `Ctrl+C`.

**Access Endpoints**:
- 🌐 **Frontend App**: [http://localhost:5173](http://localhost:5173)
- ⚡ **Backend API**: [http://127.0.0.1:8005](http://127.0.0.1:8005)
- 📚 **Interactive Swagger API Docs**: [http://127.0.0.1:8005/docs](http://127.0.0.1:8005/docs)
- ❤️ **Health Check**: [http://127.0.0.1:8005/health](http://127.0.0.1:8005/health)

---

### Option B: Manual Local Setup

#### 1. Configure & Start Backend

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env   # Or create .env
```

Edit `backend/.env`:
```env
DATABASE_URL=sqlite+aiosqlite:///./lumina.db
JWT_SECRET=super-secret-key-at-least-32-characters-long
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
ENVIRONMENT=development
```

Start backend server:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8005 --reload
```

#### 2. Configure & Start Frontend

```bash
cd frontend

# Install NPM packages
npm install

# Start Vite dev server
VITE_API_URL="http://127.0.0.1:8005" npm run dev
```

---

## 🐳 Docker & Containerization

Lumina AI includes complete multi-stage containerization for seamless cloud deployment.

### 1. Configure Root `.env`
Create a `.env` file in the root project directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_here
JWT_SECRET=supersecretjwtkeythatisatleast32characterslong
```

### 2. Build and Launch Containers
```bash
docker compose up --build -d
```

**Architecture & Container Topology**:
- 🛢️ **PostgreSQL Container (`lumina_postgres`)**: `postgres:15-alpine` running on port `5432` with volume persistence.
- ⚡ **Backend Container (`lumina_backend`)**: `python:3.11-slim` running FastAPI on port `8000`.
- 🌐 **Frontend Container (`lumina_frontend`)**: `nginx:alpine` multi-stage build running on port `3000` with client-side SPA routing fallback and `/api/` reverse proxy.

---

## 🧪 Automated Testing Suite (Pytest)

The backend features an offline integration test suite powered by `pytest` and `pytest-asyncio` with mocked LLM provider calls for sub-2-second execution.

```bash
cd backend

# Run pytest using virtual environment
./venv/bin/pytest
```

**Test Suite Coverage**:
- **Authentication (`test_auth.py`)**: Tests signup validation, duplicate email 409 conflict handling, invalid credentials handling, and profile retrieval.
- **Document Processing (`test_documents.py`)**: Tests non-PDF file rejection, oversized file enforcement, and PDF upload status transitions.
- **Quiz Scoring Engine (`test_quiz.py`)**: Tests quiz question generation and automated multi-format answer scoring against document fixtures.
- **Progress Telemetry (`test_progress.py`)**: Tests asynchronous lesson completion tracking and course percentage calculation.

---

## 🛡️ Production Hardening & Observability

1. **Rate Limiting Middleware**: Integrated **SlowAPI** enforcing a default `100 requests/min` rate limit per remote IP across all routes.
2. **Structured JSON Logging**: Implemented [backend/app/core/logging.py](file:///home/vishalr/Desktop/course%20maker/backend/app/core/logging.py) emitting structured JSON log outputs in production (`ENVIRONMENT=production`) and colorized console logs in development.
3. **Request ID Correlation & Error Masking**: `X-Request-ID` middleware attaches a unique request UUID header to every request. The global exception handler intercepts unhandled crashes, logs full tracebacks with request IDs, and returns a clean 500 error body without exposing internal stack traces.
4. **Client Error Boundaries**: React [ErrorBoundary.tsx](file:///home/vishalr/Desktop/course%20maker/frontend/src/components/ErrorBoundary.tsx) intercepts uncaught client render errors and displays a recovery interface.
5. **LLM Diagnostics Endpoints**:
   - `GET /admin/llm-status`: Provider health, active rate limits, and fallback states.
   - `GET /admin/llm-metrics`: Token consumption, latency metrics, prompt cache hit ratios, and active background job counts.

---

## 📡 REST API Endpoints Reference

| Category | Method | Endpoint | Description |
|---|---|---|---|
| **Auth** | `POST` | `/auth/signup` | Register a new user account & get JWT token |
| **Auth** | `POST` | `/auth/login` | Authenticate credentials & return access token |
| **Auth** | `GET` | `/auth/me` | Fetch authenticated user profile details |
| **Documents** | `POST` | `/documents/upload` | Ingest PDF, extract text, & index vector embeddings |
| **Documents** | `GET` | `/documents` | List uploaded user documents |
| **Documents** | `GET` | `/documents/{id}` | Retrieve document metadata & processing status |
| **Courses** | `POST` | `/courses/generate/{document_id}` | Trigger autonomous course synthesis pipeline |
| **Courses** | `GET` | `/courses` | Retrieve catalog of enrolled courses |
| **Courses** | `GET` | `/courses/{course_id}` | Fetch course structure, chapters, & lessons |
| **Courses** | `DELETE`| `/courses/{course_id}` | Delete course and associated telemetry |
| **Jobs** | `GET` | `/jobs/{job_id}` | Poll background generation job execution status |
| **Chat / RAG** | `POST` | `/chat/message` | Query grounded document vector store assistant |
| **Chat / RAG** | `GET` | `/chat/history/{course_id}` | Retrieve past grounded chat conversation history |
| **Quiz** | `POST` | `/quiz/generate/{chapter_id}` | Generate multi-format active recall quiz |
| **Quiz** | `POST` | `/quiz/submit` | Submit quiz answers & compute score breakdown |
| **Quiz** | `GET` | `/quiz/attempts/{chapter_id}` | Retrieve past quiz attempt history |
| **Flashcards** | `POST` | `/flashcards/generate/{chapter_id}` | Synthesize 3D active recall flashcard deck |
| **Flashcards** | `GET` | `/flashcards/{chapter_id}` | Retrieve generated flashcard deck |
| **Mindmap** | `GET` | `/mindmap/{course_id}` | Fetch ReactFlow concept dependency structure |
| **Mindmap** | `POST` | `/mindmap/regenerate/{course_id}` | Force regeneration of knowledge map |
| **Search** | `GET` | `/search?q={query}` | Universal cross-course content search |
| **Progress** | `POST` | `/progress/lesson/{lesson_id}` | Update lesson completion & time spent |
| **Progress** | `GET` | `/progress/course/{course_id}` | Calculate course completion percentage |
| **Dashboard** | `GET` | `/dashboard/summary` | Retrieve telemetry metrics & daily streak summary |
| **Diagnostics**| `GET` | `/admin/llm-status` | View LLM provider health & rate-limit state |
| **Diagnostics**| `GET` | `/admin/llm-metrics` | View LLM token usage, latency & cache hit ratio |

---

## 📄 License

This project is licensed under the **MIT License**.  
Built with FastAPI, React 18, LangGraph, ReactFlow, FAISS, and Google Gemini.
