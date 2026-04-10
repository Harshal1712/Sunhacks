import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, HeartPulse, Brain, Zap, Loader2 } from "lucide-react"
import { useRepo } from "@/context/RepoContext"

const FALLBACK = [
  { title: "Team Velocity",      value: "—",     change: "—",  icon: Zap,       color: "text-yellow-500" },
  { title: "Developer Health",   value: "—",     change: "—",  icon: HeartPulse,color: "text-green-500"  },
  { title: "Active Contributors",value: "—",     change: "—",  icon: Users,     color: "text-blue-500"  },
  { title: "Mental Load Index",  value: "—",     change: "—",  icon: Brain,     color: "text-purple-500"},
]

export function MetricCards() {
  const { analysisData, isLoading } = useRepo()

  const metrics = analysisData ? [
    { title: "Team Velocity",       value: analysisData.metrics.team_velocity,                     change: "+live", icon: Zap,        color: "text-yellow-500" },
    { title: "Developer Health",    value: analysisData.metrics.developer_health,                   change: "+live", icon: HeartPulse, color: "text-green-500" },
    { title: "Active Contributors", value: String(analysisData.metrics.active_contributors),        change: "live",  icon: Users,      color: "text-blue-500" },
    { title: "Mental Load Index",   value: analysisData.metrics.mental_load_index,                  change: "live",  icon: Brain,      color: "text-purple-500" },
  ] : FALLBACK

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
            {isLoading ? <Loader2 size={18} className="animate-spin text-muted-foreground" /> : <metric.icon className={metric.color} size={18} />}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? "…" : metric.value}</div>
            <p className="text-xs text-muted-foreground">
              <span className={metric.change.startsWith('+') ? "text-green-500" : "text-muted-foreground"}>
                {metric.change}
              </span> {analysisData ? "from repo analysis" : "— connect a repo"}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
