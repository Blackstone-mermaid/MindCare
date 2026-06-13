# MindCare AI

AI-powered mental wellness companion — full stack.

```
MindCareAI/
├── backend/    ← FastAPI + SQLite + Groq AI (Python)
└── frontend/   ← Next.js 15 + TypeScript + TailwindCSS
```

---

## Quick Start

### Step 1 — Get Your Free Groq API Key (30 seconds)

1. Go to **https://console.groq.com**
2. Sign up (free, no credit card)
3. Click **API Keys** → **Create API Key**
4. Copy the key (starts with `gsk_...`)

---

### Step 2 — Backend (Terminal 1)

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate
# Mac/Linux:  source venv/bin/activate
# Windows:    venv\Scripts\activate

# Install (only ~30 MB — no torch, no heavy ML)
pip install -r requirements.txt

# Configure
cp .env.example .env
```

Open `.env` and fill in:
```
GROQ_API_KEY=gsk_your_actual_key_here
SECRET_KEY=any-long-random-string-here
```

```bash
# Start backend
uvicorn main:app --reload --port 8000
```

You should see:
```
AI mode: Groq API (model: llama-3.3-70b-versatile)
MindCare AI backend ready at http://localhost:8000
```

---

### Step 3 — Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**

---

## AI Architecture

```
User Message
     │
     ├── Crisis detection (local regex — instant, never API)
     │
     ├── Emotion detection (local keyword scoring — instant)
     │
     ├── CBT retrieval (local TF-IDF cosine similarity — ~1ms)
     │
     └── Response generation
              │
              ├── Groq API → Llama 3.3 70B (if GROQ_API_KEY set)
              │   Full conversational AI with CBT context injected
              │
              └── Rule-based fallback (if no key)
                  Good responses, no API needed
```

### Why Groq?

| | Groq (used here) | OpenAI | Local models |
|---|---|---|---|
| Cost | **Free tier** | Paid | Free but heavy |
| Model | Llama 3.3 70B | GPT-4o | Depends |
| Speed | **~0.3 s** | ~2-3 s | 30-120 s |
| RAM needed | **~100 MB** | ~100 MB | 4-32 GB |
| Install size | **~30 MB** | ~5 MB | ~1.5 GB |

---

## Performance

| Metric | Value |
|--------|-------|
| Install size | ~30 MB |
| Startup time | ~2 s |
| RAM usage | ~100–150 MB |
| Response time | ~0.3 s (Groq) |
| Works on 32-bit Python | Yes |
| Works on Windows | Yes |

---

## API Reference (37 endpoints)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/auth/register` | Create account |
| POST | `/api/v1/auth/login` | Login → JWT tokens |
| POST | `/api/v1/auth/logout` | Logout |
| POST | `/api/v1/auth/refresh` | Refresh token |
| GET/PATCH | `/api/v1/users/me` | Profile |
| GET/PUT | `/api/v1/users/me/preferences` | Onboarding prefs |
| POST/GET | `/api/v1/mood` | Log/list moods |
| GET | `/api/v1/mood/today` | Today's mood |
| GET | `/api/v1/mood/stats` | Analytics |
| POST/GET | `/api/v1/journal` | Create/list entries |
| DELETE | `/api/v1/journal/{id}` | Delete entry |
| GET/POST | `/api/v1/goals` | Goals list + create |
| POST | `/api/v1/goals/{id}/complete` | Toggle complete |
| POST | `/api/v1/chat/message` | Chat with AI |
| GET | `/api/v1/chat/sessions` | Chat history |
| GET | `/api/v1/dashboard` | Dashboard data |
| GET | `/api/v1/wellness/score` | Wellness score |
| GET | `/api/v1/insights` | AI insights |
| GET/PATCH/DELETE | `/api/v1/notifications/*` | Notifications |
| GET | `/health` | Health check |

API docs: **http://localhost:8000/docs**

---

## Deployment

### Backend (Render / Railway)
```
Root dir    : backend
Build cmd   : pip install -r requirements.txt
Start cmd   : uvicorn main:app --host 0.0.0.0 --port $PORT
Env vars    : GROQ_API_KEY, SECRET_KEY, DATABASE_URL, ALLOWED_ORIGINS
```

### Frontend (Vercel)
```
Root dir    : frontend
Build cmd   : npm run build
Env var     : NEXT_PUBLIC_API_URL=https://your-backend.onrender.com/api/v1
```
