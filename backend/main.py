"""
AgentOps Backend — main.py
FastAPI application entry point.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import analysis, chat, health, reports

app = FastAPI(
    title="AgentOps API",
    description="AI-powered code repository analytics backend.",
    version="1.0.0",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(health.router,   prefix="/api",          tags=["health"])
app.include_router(analysis.router, prefix="/api/analysis", tags=["analysis"])
app.include_router(chat.router,     prefix="/api/chat",     tags=["chat"])
app.include_router(reports.router,  prefix="/api/reports",  tags=["reports"])


@app.get("/", tags=["root"])
def root():
    return {"status": "ok", "message": "AgentOps API is running."}
