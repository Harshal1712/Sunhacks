import { Sidebar } from "@/components/dashboard/Sidebar"
import { TopNav } from "@/components/dashboard/TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useRepo } from "@/context/RepoContext"
import { AlertCircle, CheckCircle2, Info } from "lucide-react"

const SEVERITY_STYLES: Record<string, string> = {
  critical: "border-l-destructive bg-destructive/5",
  high:     "border-l-orange-500 bg-orange-500/5",
  medium:   "border-l-yellow-500 bg-yellow-500/5",
  low:      "border-l-green-500 bg-green-500/5",
}
const SEVERITY_BADGE: Record<string, "destructive"|"default"|"secondary"|"outline"> = {
  critical: "destructive", high: "default", medium: "secondary", low: "outline",
}

export function TechDebtPage() {
  const { analysisData } = useRepo()

  const items = analysisData?.tech_debt ?? []
  const hasData = items.length > 0

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <h1 className="text-3xl font-bold">Technical Debt</h1>

          {!analysisData && (
            <Card>
              <CardContent className="pt-6 flex items-center gap-3 text-muted-foreground">
                <Info size={20} />
                <span>Connect a repository to see real technical debt analysis powered by Radon.</span>
              </CardContent>
            </Card>
          )}

          {hasData ? (
            <Card>
              <CardHeader>
                <CardTitle>Accumulated Debt — {items.length} issues found</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {items.map((item, i) => (
                    <div key={i} className={`p-4 bg-muted rounded-md border-l-4 ${SEVERITY_STYLES[item.severity] ?? ""}`}>
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-bold text-sm truncate max-w-[60%]">{item.module}</h3>
                        <Badge variant={SEVERITY_BADGE[item.severity] ?? "outline"}>{item.severity}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                      <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                        <span>CC: <strong>{item.cyclomatic_complexity}</strong></span>
                        <span>MI: <strong>{item.maintainability_index}</strong></span>
                        <span>LOC: <strong>{item.lines_of_code}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : analysisData ? (
            <Card>
              <CardContent className="pt-6 flex items-center gap-3 text-green-500">
                <CheckCircle2 size={20} />
                <span>No significant technical debt detected in this repository.</span>
              </CardContent>
            </Card>
          ) : null}
        </main>
      </div>
    </div>
  )
}
