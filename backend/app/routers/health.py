"""
app/routers/health.py
"""

from fastapi import APIRouter
from app.config import settings

router = APIRouter()


@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "llm_configured": bool(settings.GOOGLE_API_KEY or settings.OPENAI_API_KEY),
        "default_model":  settings.DEFAULT_LLM_MODEL,
    }
