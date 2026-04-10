import { useState } from "react"
import { Sidebar } from "./Sidebar"
import { TopNav } from "./TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Download, TrendingUp, TrendingDown, AlertCircle, Clock,
  IndianRupee, Loader2, RefreshCw, Info
} from "lucide-react"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend
} from "recharts"
import { generateBusinessReport, BusinessReport } from "@/lib/api"
import { useRepo } from "@/context/RepoContext"
import { toast } from "sonner"

export function BusinessReportPage() {
  const { analysisData, repoUrl } = useRepo()
  const [report, setReport]       = useState<BusinessReport | null>(null)
  const [loading, setLoading]     = useState(false)

  const handleGenerate = async () => {
    if (!repoUrl) {
      toast.error("Connect a repository first.")
      return
    }
    setLoading(true)
    try {
      const r = await generateBusinessReport(repoUrl)
      setReport(r)
      toast.success("Business report generated!")
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const m = analysisData?.metrics
  const healthScore    = report?.overall_health_score   ?? m?.overall_health_score   ?? 0
  const riskCost       = report?.estimated_risk_cost    ?? m?.estimated_risk_cost    ?? "N/A"
  const criticalCount  = report?.critical_files_count   ?? m?.critical_files_count   ?? 0
  const actionTimeline = report?.action_timeline ?? "2 Sprints"

  const scorecard  = report?.scorecard  ?? []
  const actions    = report?.recommended_actions ?? []
  const timeline   = report?.prediction_timeline ?? analysisData?.trend_data?.map((t,i) => ({
    week: `W${i+1}`, health: t.health, debt: t.debt
  })) ?? []
  const costOfInaction = report?.cost_of_inaction ?? {}

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      <Sidebar className="no-print" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="no-print"><TopNav /></div>
        <main className="flex-1 overflow-y-auto p-6 space-y-8 main-content">

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">CEO Business Impact Report</h1>
              <p className="text-muted-foreground mt-1 text-lg italic">Written for non-technical stakeholders</p>
              {report && <p className="text-xs text-muted-foreground mt-2">Generated: {new Date(report.generated_at).toLocaleString()}</p>}
            </div>
            <div className="flex gap-2 no-print">
              <Button onClick={() => window.print()} variant="outline" className="gap-2">
                <Download size={18} />Download PDF
              </Button>
              <Button onClick={handleGenerate} disabled={loading || !analysisData}
                className="bg-[#ff6b6b] hover:bg-[#ff5252] text-white gap-2 font-bold">
                {loading ? <Loader2 className="animate-spin" size={18} /> : <RefreshCw size={18} />}
                {loading ? "Generating…" : report ? "Regenerate" : "Generate Report"}
              </Button>
            </div>
          </div>

          {!analysisData && (
            <Card><CardContent className="pt-6 flex items-center gap-3 text-muted-foreground">
              <Info size={20} /><span>Connect a repository and then click <strong>Generate Report</strong> to create an AI-powered CEO report.</span>
            </CardContent></Card>
          )}

          {/* KPI cards */}
          <div className="grid gap-6 md:grid-cols-4">
            <Card className="bg-card border-l-4 border-l-primary">
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Overall Health Score</p>
                <div className="text-3xl font-bold mt-2">{healthScore}/100</div>
                <Badge className={`mt-2 ${healthScore > 70 ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"}`}>
                  {healthScore > 70 ? "Healthy" : "Needs Attention"}
                </Badge>
              </CardContent>
            </Card>
            <Card className="bg-card border-l-4 border-l-destructive">
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Estimated Risk Cost</p>
                <div className="text-3xl font-bold mt-2 flex items-center"><IndianRupee size={24} className="mr-1" />{riskCost.replace("₹","")}</div>
                <p className="text-xs text-muted-foreground mt-2">Potential loss due to failures</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-l-4 border-l-red-500">
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Critical Files</p>
                <div className="text-3xl font-bold mt-2">{criticalCount}</div>
                <p className="text-xs text-muted-foreground mt-2">Requires immediate refactoring</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-l-4 border-l-green-500">
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-muted-foreground">Action Timeline</p>
                <div className="text-3xl font-bold mt-2">{actionTimeline}</div>
                <p className="text-xs text-muted-foreground mt-2">Recommended fix window</p>
              </CardContent>
            </Card>
          </div>

          {/* Executive summary */}
          {report?.executive_summary && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold">Executive Summary</h2>
              <Card><CardContent className="pt-6">
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{report.executive_summary}</p>
              </CardContent></Card>
            </section>
          )}

          {/* Cost of Inaction */}
          {Object.keys(costOfInaction).length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <AlertCircle className="text-destructive" size={24} />The Cost of Inaction
              </h2>
              <div className="grid gap-6 md:grid-cols-3">
                {Object.entries(costOfInaction).map(([key, val]) => (
                  <Card key={key} className="bg-[#451212]/30 border-red-900/50">
                    <CardContent className="pt-6">
                      <p className="text-sm font-medium text-red-200/70 capitalize">{key.replace(/_/g," ")}</p>
                      <div className="text-2xl font-bold text-red-500 mt-2">{val}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Trend timeline */}
          {timeline.length > 0 && (
            <section className="space-y-4 pt-4">
              <h2 className="text-xl font-bold">Health Trend Timeline</h2>
              <Card>
                <CardContent className="pt-6">
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={timeline}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                        <XAxis dataKey="week" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis domain={[0,100]} stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip contentStyle={{ backgroundColor:"#1a1a1a", border:"1px solid #333" }} itemStyle={{ color:"#fff" }} />
                        <Legend />
                        <ReferenceLine y={80} label={{ value:'Critical Threshold', position:'insideBottomRight', fill:'#ef4444', fontSize:12 }} stroke="#ef4444" strokeDasharray="3 3" />
                        <Line type="monotone" dataKey="health" name="Health" stroke="#22c55e" strokeWidth={3} dot={false} />
                        <Line type="monotone" dataKey="debt"   name="Debt"   stroke="#ef4444" strokeWidth={3} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Scorecard */}
          {scorecard.length > 0 && (
            <section className="space-y-4 pt-4">
              <h2 className="text-xl font-bold">Component Health Scorecard</h2>
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead>Component</TableHead><TableHead>Current</TableHead>
                        <TableHead>90-Day Predicted</TableHead><TableHead className="text-center">Trend</TableHead>
                        <TableHead>Priority</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {scorecard.map((row: any, i: number) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium">{row.component}</TableCell>
                          <TableCell>{row.current}</TableCell>
                          <TableCell className={row.trend === "down" ? "text-green-500" : "text-red-500"}>{row.predicted}</TableCell>
                          <TableCell className="text-center">
                            {row.trend === "up"   && <TrendingUp   className="text-red-500 mx-auto"   size={20} />}
                            {row.trend === "down" && <TrendingDown className="text-green-500 mx-auto" size={20} />}
                            {row.trend === "stable" && <div className="text-muted-foreground mx-auto">—</div>}
                          </TableCell>
                          <TableCell>
                            <Badge variant={row.priority === "Critical" ? "destructive" : row.priority === "High" ? "default" : "secondary"}>
                              {row.priority}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </section>
          )}

          {/* Recommended Actions */}
          {actions.length > 0 && (
            <section className="space-y-4 pt-4">
              <h2 className="text-xl font-bold">Recommended Actions</h2>
              <div className="grid gap-6 md:grid-cols-3">
                {actions.map((action: any, i: number) => (
                  <Card key={i}>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base">{action.title}</CardTitle>
                        <Badge variant={action.priority === "Critical" ? "destructive" : action.priority === "High" ? "default" : "secondary"}>
                          {action.priority}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground">{action.description}</p>
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="flex items-center gap-1"><Clock size={12}/> {action.dev_days} Dev Days</span>
                        <span className="flex items-center gap-1 text-green-500"><IndianRupee size={12}/> {action.savings}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          <div className="pb-10" />
        </main>
      </div>
    </div>
  )
}
