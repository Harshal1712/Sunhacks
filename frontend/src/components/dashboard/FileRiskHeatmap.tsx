import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useRepo } from "@/context/RepoContext"

const FALLBACK = [
  { name: "auth/service.ts", risk: 90 }, { name: "api/routes.ts", risk: 75 },
  { name: "db/client.ts", risk: 30 },    { name: "utils/cn.ts", risk: 10 },
  { name: "ui/button.tsx", risk: 25 },   { name: "hooks/auth.ts", risk: 60 },
]

export function FileRiskHeatmap() {
  const { analysisData } = useRepo()
  const files = analysisData?.file_risks
    ? analysisData.file_risks.slice(0, 6).map(f => ({
        name: f.file.split("/").slice(-2).join("/"),
        risk: f.risk_score,
      }))
    : FALLBACK

  return (
    <Card>
      <CardHeader>
        <CardTitle>File Risk Heatmap</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {files.map((file) => (
            <div key={file.name}
              className={`p-3 rounded-md text-xs font-medium border transition-all hover:scale-105 cursor-pointer ${
                file.risk > 80 ? "bg-destructive/20 border-destructive text-destructive" :
                file.risk > 50 ? "bg-yellow-500/20 border-yellow-500 text-yellow-700" :
                "bg-green-500/20 border-green-500 text-green-700"}`}>
              <div className="truncate">{file.name}</div>
              <div className="text-lg font-bold mt-1">{file.risk}%</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
