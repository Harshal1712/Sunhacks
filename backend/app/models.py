"""
app/models.py — Pydantic schemas for request/response payloads.
"""

from __future__ import annotations
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, HttpUrl, field_validator


# ── Analysis ──────────────────────────────────────────────────────────────────

class AnalysisRequest(BaseModel):
    repo_url: str
    branch: str = "main"
    model: str = "llama-3.1-8b-instant"
    max_commits: int = 500
    api_key: str = ""

    @field_validator("repo_url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        if not (v.startswith("https://") or v.startswith("http://")):
            raise ValueError("repo_url must start with https://")
        return v.rstrip("/")


class FileRisk(BaseModel):
    file: str
    risk_score: int
    authors: int
    churn: str          # "High" | "Medium" | "Low"
    complexity: str     # "High" | "Medium" | "Low"
    complexity_score: float
    commit_count: int


class FileRiskPrediction(BaseModel):
    file: str
    current: int
    predicted: int
    change: str
    confidence: str


class DeveloperStat(BaseModel):
    name: str
    commits: int
    files_touched: int
    churn_rate: float
    stress_score: int
    status: str         # "Healthy" | "Low Risk" | "Medium Risk" | "High Risk"


class TechDebtItem(BaseModel):
    module: str
    description: str
    severity: str       # "critical" | "high" | "medium" | "low"
    cyclomatic_complexity: float
    maintainability_index: float
    lines_of_code: int


class MetricSummary(BaseModel):
    team_velocity: str
    developer_health: str
    active_contributors: int
    mental_load_index: str
    overall_health_score: int
    estimated_risk_cost: str
    critical_files_count: int


class TrendPoint(BaseModel):
    name: str
    health: int
    debt: int


class BugPoint(BaseModel):
    name: str
    new: int
    fixed: int
    recurring: int


class AnalysisResult(BaseModel):
    repo_url: str
    branch: str
    status: str
    metrics: MetricSummary
    file_risks: List[FileRisk]
    file_predictions: List[FileRiskPrediction]
    developers: List[DeveloperStat]
    tech_debt: List[TechDebtItem]
    trend_data: List[TrendPoint]
    bug_data: List[BugPoint]
    ai_summary: str
    repo_id: str


# ── Chat ──────────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str = "user"      # ✅ default added
    content: str = ""       # ✅ default added


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[Dict[str, Any]]] = []   # ✅ safe
    repo_context: Optional[Dict[str, Any]] = {}
    model: Optional[str] = "llama-3.1-8b-instant"
    api_key: Optional[str] = ""


class ChatResponse(BaseModel):
    response: str   # ✅ FIXED (was reply before)


# ── Reports ─────────────────────────────────────────────

class ReportRequest(BaseModel):
    repo_url: str
    model: Optional[str] = "llama-3.1-8b-instant"
    api_key: Optional[str] = ""


class ReportSection(BaseModel):
    title: str
    content: str


class BusinessReport(BaseModel):
    overall_health_score: int
    estimated_risk_cost: str
    critical_files_count: int
    action_timeline: str
    executive_summary: str
    cost_of_inaction: Dict[str, str]
    scorecard: List[Dict[str, Any]]
    recommended_actions: List[Dict[str, Any]]
    prediction_timeline: List[Dict[str, Any]]
    generated_at: str