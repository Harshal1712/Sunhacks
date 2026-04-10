"""
app/routers/chat.py
"""

from fastapi import APIRouter, HTTPException
from app.models import ChatRequest, ChatResponse
from app.services.ai_service import chat_with_agent

router = APIRouter()


@router.post("/")
async def chat_endpoint(request: ChatRequest):
    """Chat with AI agent."""
    try:
        result = await chat_with_agent(
            message=request.message,
            history=request.history or [],
            repo_context=request.repo_context or {},
            model=request.model or "llama-3.1-8b-instant",
            api_key=request.api_key or "",
        )
        return ChatResponse(response=result["response"])
    except Exception as e:
        print("ROUTE ERROR:", str(e))
        raise HTTPException(status_code=500, detail=str(e))