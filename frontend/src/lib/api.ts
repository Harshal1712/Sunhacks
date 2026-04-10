// src/lib/api.ts
// Centralised API client for AgentOps backend

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export interface AnalysisRequest {
  repo_url: string;
  branch?: string;
  model?: string;
  max_commits?: number;
  api_key?: string;
}

export interface FileRisk {
  file: string;
  risk_score: number;
  authors: number;
  churn: string;
  complexity: string;
  complexity_score: number;
  commit_count: number;
}

export interface FileRiskPrediction {
  file: string;
  current: number;
  predicted: number;
  change: string;
  confidence: string;
}

export interface DeveloperStat {
  name: string;
  commits: number;
  files_touched: number;
  churn_rate: number;
  stress_score: number;
  status: string;
}

export interface TechDebtItem {
  module: string;
  description: string;
  severity: string;
  cyclomatic_complexity: number;
  maintainability_index: number;
  lines_of_code: number;
}

export interface MetricSummary {
  team_velocity: string;
  developer_health: string;
  active_contributors: number;
  mental_load_index: string;
  overall_health_score: number;
  estimated_risk_cost: string;
  critical_files_count: number;
}

export interface TrendPoint { name: string; health: number; debt: number; }
export interface BugPoint   { name: string; new: number; fixed: number; recurring: number; }

export interface AnalysisResult {
  repo_url: string;
  branch: string;
  status: string;
  repo_id: string;
  metrics: MetricSummary;
  file_risks: FileRisk[];
  file_predictions: FileRiskPrediction[];
  developers: DeveloperStat[];
  tech_debt: TechDebtItem[];
  trend_data: TrendPoint[];
  bug_data: BugPoint[];
  ai_summary: string;
  error?: string;
}

export interface ChatMessage { role: "user" | "assistant"; content: string; }

export interface BusinessReport {
  overall_health_score: number;
  estimated_risk_cost: string;
  critical_files_count: number;
  action_timeline: string;
  executive_summary: string;
  cost_of_inaction: Record<string, string>;
  scorecard: any[];
  recommended_actions: any[];
  prediction_timeline: any[];
  generated_at: string;
}

// ── helpers ──────────────────────────────────────────────────────────────────

function getSettings() {
  try {
    const raw = localStorage.getItem("agentops-settings");
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ── Analysis ──────────────────────────────────────────────────────────────────

export async function startAnalysis(req: AnalysisRequest): Promise<{ status: string; repo_id: string }> {
  const s = getSettings();
  return apiFetch("/analysis/start", {
    method: "POST",
    body: JSON.stringify({
      repo_url:    req.repo_url,
      branch:      req.branch || s.githubBranch || "main",
      model:       req.model  || s.model        || "gemini-1.5-flash",
      max_commits: req.max_commits || 500,
      api_key:     req.api_key || s.apiKey || "",
    }),
  });
}

export async function getAnalysis(repoId: string): Promise<AnalysisResult> {
  return apiFetch(`/analysis/${repoId}`);
}

export async function pollAnalysis(
  repoId: string,
  onUpdate: (result: AnalysisResult) => void,
  intervalMs = 2500,
  timeoutMs  = 180_000,
): Promise<AnalysisResult> {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const timer = setInterval(async () => {
      try {
        const result = await getAnalysis(repoId);
        onUpdate(result);
        if (result.status === "completed" || result.status === "error") {
          clearInterval(timer);
          if (result.status === "error") reject(new Error(result.error || "Analysis failed"));
          else resolve(result);
        }
        if (Date.now() - start > timeoutMs) {
          clearInterval(timer);
          reject(new Error("Analysis timed out."));
        }
      } catch (e) {
        clearInterval(timer);
        reject(e);
      }
    }, intervalMs);
  });
}

// ── Chat ──────────────────────────────────────────────────────────────────────

export async function sendChatMessage(
  message: string,
  history: ChatMessage[],
  repoContext?: Partial<AnalysisResult>,
): Promise<{ reply: string; model_used: string }> {
  const s = getSettings();
  return apiFetch("/chat", {
    method: "POST",
    body: JSON.stringify({
      message,
      history,
      repo_context: repoContext || null,
      model:   s.model   || "gemini-1.5-flash",
      api_key: s.apiKey  || "",
    }),
  });
}

// ── Reports ───────────────────────────────────────────────────────────────────

export async function generateBusinessReport(repoUrl: string): Promise<BusinessReport> {
  const s = getSettings();
  return apiFetch("/reports/business", {
    method: "POST",
    body: JSON.stringify({
      repo_url: repoUrl,
      model:    s.model   || "gemini-1.5-flash",
      api_key:  s.apiKey  || "",
    }),
  });
}

// ── Persistence (localStorage) ────────────────────────────────────────────────

const REPO_KEY = "agentops-current-repo";

export function saveCurrentRepo(repoId: string, repoUrl: string) {
  localStorage.setItem(REPO_KEY, JSON.stringify({ repoId, repoUrl }));
}

export function loadCurrentRepo(): { repoId: string; repoUrl: string } | null {
  try {
    const raw = localStorage.getItem(REPO_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
