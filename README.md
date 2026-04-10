# AgentOps — Full-Stack AI Code Intelligence Platform

> **Real-time repository analysis powered by PyDriller + Radon + LangChain**

---

## Architecture

```
AgentOps/
├── backend/                  ← FastAPI + PyDriller + Radon + LangChain
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env.example          ← copy to .env and fill in keys
│   └── app/
│       ├── config.py         ← pydantic-settings
│       ├── models.py         ← all Pydantic schemas
│       ├── routers/
│       │   ├── analysis.py   ← POST /api/analysis/start, GET /api/analysis/{id}
│       │   ├── chat.py       ← POST /api/chat
│       │   ├── reports.py    ← POST /api/reports/business
│       │   └── health.py     ← GET /api/health
│       └── services/
│           ├── analyzer.py   ← PyDriller git mining + Radon complexity
│           ├── ai_service.py ← LangChain (Gemini / GPT-4o / DeepSeek)
│           └── cache.py      ← in-memory result store (swap for Redis in prod)
│
├── frontend/                 ← React + TypeScript + Vite + Tailwind
│   ├── src/
│   │   ├── lib/api.ts        ← typed API client
│   │   ├── context/
│   │   │   └── RepoContext.tsx ← global repo analysis state
│   │   └── components/dashboard/
│   │       ├── ConnectRepoDialog.tsx  ← triggers real analysis
│   │       ├── ChatPanel.tsx          ← live LangChain chat
│   │       ├── MetricCards.tsx        ← live KPIs
│   │       ├── TrendCharts.tsx        ← live charts
│   │       ├── FileRiskHeatmap.tsx    ← live heatmap
│   │       ├── FileRiskPage.tsx       ← full risk + 90-day prediction
│   │       ├── TechDebtPage.tsx       ← Radon debt items
│   │       ├── DeveloperHealthPage.tsx← commit-derived stress scores
│   │       ├── BusinessReportPage.tsx ← AI CEO report
│   │       └── SettingsPage.tsx       ← model/key config
│   ├── .env                  ← VITE_API_URL=http://localhost:8000/api
│   ├── Dockerfile
│   └── nginx.conf
│
└── docker-compose.yml
```

---

## Quick Start

### Option A — Local (recommended for development)

**1. Backend**

```bash
cd backend
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY (Gemini) or OPENAI_API_KEY

python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
Swagger docs at: http://localhost:8000/docs

**2. Frontend**

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

### Option B — Docker Compose

```bash
# 1. Add your API key to backend/.env
cp backend/.env.example backend/.env
echo "GOOGLE_API_KEY=your_key_here" >> backend/.env

# 2. Build and run
docker compose up --build
```

- Frontend: http://localhost:5173  
- Backend:  http://localhost:8000  
- API docs: http://localhost:8000/docs

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env`:

| Variable | Required | Description |
|---|---|---|
| `GOOGLE_API_KEY` | ✅ (or OpenAI) | Gemini API key from [aistudio.google.com](https://aistudio.google.com) |
| `OPENAI_API_KEY` | optional | For GPT-4o / DeepSeek |
| `DEFAULT_LLM_MODEL` | optional | `gemini-1.5-flash` (default) |
| `FRONTEND_ORIGIN` | optional | CORS origin, default `http://localhost:5173` |
| `REPOS_CACHE_DIR` | optional | Where cloned repos are cached |
| `MAX_COMMITS` | optional | Max commits to analyse (default 500) |
| `GITHUB_TOKEN` | optional | For private GitHub repos |

---

## How It Works

### Analysis Pipeline

```
User pastes repo URL
       │
       ▼
POST /api/analysis/start
       │
       ▼
Background task:
  1. git clone / pull  (GitPython)
  2. Walk commit history (PyDriller)
     - file churn counts
     - author maps
     - commit velocity
  3. Static analysis (Radon)
     - Cyclomatic Complexity (cc_visit)
     - Maintainability Index (mi_visit)
     - Lines of Code (raw analysis)
  4. Risk scoring (weighted formula)
  5. 90-day risk prediction
  6. Developer stress scoring
  7. Tech debt prioritisation
  8. AI summary (LangChain → Gemini/GPT)
       │
       ▼
GET /api/analysis/{repo_id}  ← frontend polls every 2.5s
       │
       ▼
Dashboard updates live
```

### Risk Score Formula

```
risk = (commits/30 × 35)          # churn weight
     + (authors/10 × 20)          # knowledge spread
     + (cyclomatic/30 × 30)       # complexity weight
     + ((100-maintainability)/100 × 15)  # MI penalty
```

### Chat Context

The chat endpoint receives the full analysis result as context, so the LangChain agent can answer questions like:
- "Which file is most likely to cause a production bug?"
- "Which developer is closest to burnout?"
- "What's the ROI of refactoring the auth module?"

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check + LLM config status |
| `POST` | `/api/analysis/start` | Start background analysis |
| `GET` | `/api/analysis/{repo_id}` | Poll for results |
| `DELETE` | `/api/analysis/{repo_id}` | Clear cached result |
| `POST` | `/api/chat` | Chat with AI about the codebase |
| `POST` | `/api/reports/business` | Generate CEO business report |

Full interactive docs: http://localhost:8000/docs

---

## Supported Languages

PyDriller works on all git repos. Radon complexity analysis supports:

- Python (`.py`) — full CC + MI + LOC
- JavaScript / TypeScript (`.js`, `.ts`, `.tsx`, `.jsx`) — LOC + churn
- Java, Go, Ruby, C#, C++, Rust — churn + author analysis

---

## Supported AI Models

Configure in Settings page or `backend/.env`:

| Model | Provider | Notes |
|---|---|---|
| `gemini-1.5-flash` | Google | Default, fast & free tier available |
| `gemini-1.5-pro` | Google | More capable, higher cost |
| `gpt-4o` | OpenAI | Best quality, requires paid key |
| `deepseek-v3` | DeepSeek | Cost-effective alternative |

---

## Production Deployment

For production, consider:

1. **Replace in-memory cache** with Redis:
   ```python
   # app/services/cache.py → use redis-py or aioredis
   ```

2. **Add authentication** (e.g., JWT middleware)

3. **Use a task queue** (Celery + Redis) for heavy repos

4. **Increase `MAX_COMMITS`** carefully — 500 is safe for most repos

5. **Set `GITHUB_TOKEN`** for private repositories

---

## Troubleshooting

**"Analysis not found"** — The analysis hasn't completed yet. The frontend polls automatically; wait a moment.

**"GOOGLE_API_KEY is not configured"** — Add your key to `backend/.env` and restart the backend.

**Analysis stuck at "running"** — Very large repos (50k+ commits) may take >2 min. Increase `ANALYSIS_TIMEOUT_SECONDS` in `.env`.

**Private repo fails** — Set `GITHUB_TOKEN` in `.env` with a Personal Access Token that has `repo` scope.

---

## License

MIT
