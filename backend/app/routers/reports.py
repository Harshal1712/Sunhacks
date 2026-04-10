"""
app/routers/reports.py
"""

from datetime import datetime
from fastapi import APIRouter, HTTPException
from app.models import ReportRequest
from app.services import ai_service, cache
import hashlib

router = APIRouter()


@router.post("/business")
async def generate_business_report(req: ReportRequest):
    """Generate AI-powered CEO business impact report for an analysed repo."""
    repo_id = hashlib.md5(f"{req.repo_url}@main".encode()).hexdigest()[:12]
    data    = cache.get(repo_id)

    if data is None:
        raise HTTPException(
            status_code=404,
            detail="No analysis found for this repo. Run /api/analysis/start first.",
        )
    if data.get("status") in ("running", "error"):
        raise HTTPException(
            status_code=409,
            detail=f"Analysis status: {data.get('status')}. Wait for it to complete.",
        )

    ai_report = await ai_service.generate_business_report(
        data, model=req.model, api_key=req.api_key
    )
    m = data.get("metrics", {})

    # Build prediction timeline from trend_data
    trend = data.get("trend_data", [])
    prediction_timeline = []
    for i, pt in enumerate(trend):
        prediction_timeline.append({
            "week":   f"W{i+1}",
            "health": pt.get("health", 80),
            "debt":   pt.get("debt", 30),
        })

    return {
        "overall_health_score":  m.get("overall_health_score", 0),
        "estimated_risk_cost":   m.get("estimated_risk_cost", "N/A"),
        "critical_files_count":  m.get("critical_files_count", 0),
        "action_timeline":       "2 Sprints",
        "executive_summary":     ai_report.get("executive_summary", ""),
        "cost_of_inaction":      ai_report.get("cost_of_inaction", {}),
        "scorecard":             ai_report.get("scorecard", []),
        "recommended_actions":   ai_report.get("recommended_actions", []),
        "prediction_timeline":   prediction_timeline,
        "generated_at":          datetime.utcnow().isoformat(),
    }
