import { Sidebar } from "@/components/dashboard/Sidebar"
import { TopNav } from "@/components/dashboard/TopNav"
import { DeveloperStress } from "@/components/dashboard/DeveloperStress"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Activity, Brain, Users, Zap, Download, Info } from "lucide-react"
import { useRepo } from "@/context/RepoContext"

export function DeveloperHealthPage() {
  const { analysisData } = useRepo()

  const devs      = analysisData?.developers ?? []
  const highRisk  = devs.filter(d => d.stress_score >= 80)
  const avgStress = devs.length ? Math.round(devs.reduce((s,d) => s + d.stress_score, 0) / devs.length) : null
  const m         = analysisData?.metrics

  const exportCSV = () => {
    const headers = ["Developer", "Commits", "Files Touched", "Stress Score", "Status"]
    const rows    = devs.map(d => [d.name, d.commits, d.files_touched, d.stress_score, d.status])
    const content = [headers, ...rows].map(e => e.join(",")).join("\n")
    const blob    = new Blob([content], { type: "text/csv;charset=utf-8;" })
    const url     = URL.createObjectURL(blob)
    const a       = document.createElement("a")
    a.href = url; a.download = "developer_health.csv"; a.click()
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <div className="no-print"><Sidebar /></div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="no-print"><TopNav /></div>
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col space-y-1">
              <h1 className="text-3xl font-bold tracking-tight">Developer Health</h1>
              <p className="text-muted-foreground">Commit-derived mental load and burnout indicators.</p>
            </div>
            {devs.length > 0 && (
              <Button variant="outline" className="gap-2 no-print" onClick={exportCSV}>
                <Download size={16} />Export CSV
              </Button>
            )}
          </div>

          {!analysisData && (
            <Card><CardContent className="pt-6 flex items-center gap-3 text-muted-foreground">
              <Info size={20} /><span>Connect a repository to see live developer health metrics.</span>
            </CardContent></Card>
          )}

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Stress Score</CardTitle>
                <Brain className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgStress !== null ? `${avgStress}%` : "—"}</div>
                <p className="text-xs text-muted-foreground">Based on commit velocity</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Burnout Alerts</CardTitle>
                <Zap className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{analysisData ? highRisk.length : "—"}</div>
                <p className="text-xs text-muted-foreground">
                  {highRisk.length > 0 ? `Action required for ${highRisk.map(d=>d.name).join(", ")}` : "No critical alerts"}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Team Velocity</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{m?.team_velocity ?? "—"}</div>
                <p className="text-xs text-muted-foreground">From repo analysis</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Contributors</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{m?.active_contributors ?? "—"}</div>
                <p className="text-xs text-muted-foreground">Active in this branch</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-7">
            <div className="md:col-span-4"><DeveloperStress /></div>
            <Card className="md:col-span-3">
              <CardHeader>
                <CardTitle>Health Summary</CardTitle>
                <CardDescription>Derived from commit patterns via PyDriller.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {m?.overall_health_score ?? "?"}
                    </div>
                    <div>
                      <div className="font-semibold text-sm">Overall Score</div>
                      <div className={`text-xs ${(m?.overall_health_score ?? 0) > 70 ? "text-green-500" : "text-amber-500"}`}>
                        {(m?.overall_health_score ?? 0) > 70 ? "Good team health" : "Needs attention"}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {analysisData
                      ? `Mental load index is ${m?.mental_load_index}. ${devs.length} contributors analysed across ${analysisData.branch} branch.`
                      : "Connect a repository to see health insights."}
                  </p>
                  {analysisData?.ai_summary && (
                    <p className="text-xs text-muted-foreground border-t pt-3 line-clamp-4">
                      {analysisData.ai_summary}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
