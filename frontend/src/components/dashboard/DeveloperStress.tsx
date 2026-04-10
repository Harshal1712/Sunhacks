import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRepo } from "@/context/RepoContext"

const FALLBACK = [
  { name: "Alex",   level: 20, status: "Low" },
  { name: "Jordan", level: 65, status: "Medium" },
  { name: "Taylor", level: 85, status: "High" },
  { name: "Sam",    level: 30, status: "Low" },
]

export function DeveloperStress() {
  const { analysisData } = useRepo()
  const stressLevels = analysisData?.developers
    ? analysisData.developers.slice(0, 6).map(d => ({
        name:   d.name,
        level:  d.stress_score,
        status: d.status,
      }))
    : FALLBACK

  return (
    <Card>
      <CardHeader><CardTitle>Team Mental Load</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        {stressLevels.map((dev) => (
          <div key={dev.name} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>{dev.name}</span>
              <span className={dev.level > 80 ? "text-destructive" : dev.level > 50 ? "text-yellow-500" : "text-green-500"}>
                {dev.status}
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className={`h-full transition-all ${dev.level > 80 ? "bg-destructive" : dev.level > 50 ? "bg-yellow-500" : "bg-green-500"}`}
                style={{ width: `${dev.level}%` }} />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
