"""
app/routers/analysis.py
"""

from __future__ import annotations

import hashlib
from typing import Any, Dict

from fastapi import APIRouter, BackgroundTasks, HTTPException

from app.models import AnalysisRequest
from app.services import analyzer, cache, ai_service
from app.config import settings

router = APIRouter()

# ── background task ───────────────────────────────────────────────────────────

async def _run_analysis(req: AnalysisRequest) -> None:
    repo_id = hashlib.md5(f"{req.repo_url}@{req.branch}".encode()).hexdigest()[:12]

    cache.set(repo_id, {"status": "running", "repo_id": repo_id, "repo_url": req.repo_url})

    try:
        token = req.api_key if req.repo_url.startswith("https://github.com") else settings.GITHUB_TOKEN
        data  = await analyzer.analyse_repository(
            repo_url    = req.repo_url,
            branch      = req.branch,
            max_commits = min(req.max_commits, settings.MAX_COMMITS),
            token       = token,
        )
        data["ai_summary"] = await ai_service.generate_analysis_summary(
            data, model=req.model, api_key=req.api_key
        )
        cache.set(repo_id, data)
    except Exception as exc:
        cache.set(repo_id, {
            "status":   "error",
            "repo_id":  repo_id,
            "repo_url": req.repo_url,
            "error":    str(exc),
        })


# ── endpoints ─────────────────────────────────────────────────────────────────

@router.post("/start")
async def start_analysis(req: AnalysisRequest, background_tasks: BackgroundTasks):
    """Kick off a background analysis. Returns repo_id immediately."""
    repo_id = hashlib.md5(f"{req.repo_url}@{req.branch}".encode()).hexdigest()[:12]
    background_tasks.add_task(_run_analysis, req)
    return {"status": "started", "repo_id": repo_id, "message": "Analysis running in background."}


@router.get("/")                          # ✅ static route FIRST
async def list_analyses():
    return {"repo_ids": cache.all_keys()}


@router.get("/{repo_id}")                 # ✅ dynamic route AFTER
async def get_analysis(repo_id: str) -> Dict[str, Any]:
    """Poll for analysis results."""
    result = cache.get(repo_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Analysis not found. Start an analysis first.")
    return result


@router.delete("/{repo_id}")
async def delete_analysis(repo_id: str):
    cache.delete(repo_id)
    return {"status": "deleted"}