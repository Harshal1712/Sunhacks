import { Sidebar } from "./Sidebar"
import { TopNav } from "./TopNav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Download, AlertCircle, Info } from "lucide-react"
import { useRepo } from "@/context/RepoContext"

export function FileRiskPage() {
  const { analysisData } = useRepo()

  const currentRiskData = analysisData?.file_risks ?? []
  const predictionData  = analysisData?.file_predictions ?? []

  const criticalCount = predictionData.filter(p => p.predicted >= 80 && p.current < 80).length

  const exportCSV = (data: any[], name: string) => {
    const headers = Object.keys(data[0] ?? {})
    const rows    = data.map(d => headers.map(h => d[h]))
    const content = [headers, ...rows].map(e => e.join(",")).join("\n")
    const blob    = new Blob([content], { type: "text/csv;charset=utf-8;" })
    const url     = URL.createObjectURL(blob)
    const a       = document.createElement("a")
    a.href = url; a.download = name; a.click()
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar className="no-print" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="no-print"><TopNav /></div>
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">File Risk Analysis</h1>
              <p className="text-muted-foreground">Risk assessment based on PyDriller churn + Radon complexity.</p>
            </div>
            {predictionData.length > 0 && (
              <Button variant="outline" className="gap-2 no-print"
                onClick={() => exportCSV(predictionData, "file_risk_prediction.csv")}>
                <Download size={16} />Export CSV
              </Button>
            )}
          </div>

          {!analysisData ? (
            <Card><CardContent className="pt-6 flex items-center gap-3 text-muted-foreground">
              <Info size={20} /><span>Connect a repository to see real file risk analysis.</span>
            </CardContent></Card>
          ) : (
            <Tabs defaultValue="current" className="w-full">
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="current">Current Risk</TabsTrigger>
                <TabsTrigger value="prediction">90-Day Prediction</TabsTrigger>
              </TabsList>

              <TabsContent value="current">
                <Card>
                  <CardHeader><CardTitle>Current Risk Level per File</CardTitle></CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>File</TableHead><TableHead>Risk Score</TableHead>
                          <TableHead>Authors</TableHead><TableHead>Churn</TableHead>
                          <TableHead>Complexity</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {currentRiskData.map((row) => (
                          <TableRow key={row.file}>
                            <TableCell className="font-medium max-w-[240px] truncate">{row.file}</TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                row.risk_score >= 80 ? 'bg-red-500/10 text-red-500' :
                                row.risk_score >= 60 ? 'bg-amber-500/10 text-amber-500' :
                                'bg-green-500/10 text-green-500'}`}>
                                {row.risk_score}/100
                              </span>
                            </TableCell>
                            <TableCell>{row.authors}</TableCell>
                            <TableCell>{row.churn}</TableCell>
                            <TableCell>{row.complexity}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="prediction" className="space-y-6">
                {criticalCount > 0 && (
                  <div className="bg-red-500/15 border border-red-500/30 p-4 rounded-lg flex items-start gap-3">
                    <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
                    <div>
                      <h3 className="text-red-500 font-semibold text-sm">Action Recommended</h3>
                      <p className="text-red-500/80 text-sm">
                        {criticalCount} file{criticalCount > 1 ? "s are" : " is"} predicted to cross the CRITICAL threshold (80+) within 90 days.
                      </p>
                    </div>
                  </div>
                )}
                <Card>
                  <CardHeader>
                    <CardTitle>90-Day Predictive Analysis</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Based on commit velocity and complexity trends from PyDriller + Radon.
                    </p>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>File</TableHead><TableHead>Current</TableHead>
                          <TableHead>Predicted</TableHead><TableHead>Change</TableHead>
                          <TableHead>Confidence</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {predictionData.map((row) => (
                          <TableRow key={row.file}>
                            <TableCell className="font-medium max-w-[240px] truncate">{row.file}</TableCell>
                            <TableCell>{row.current}/100</TableCell>
                            <TableCell className={`font-semibold ${
                              row.predicted >= 80 ? 'text-red-500' :
                              row.predicted > row.current ? 'text-amber-500' : 'text-green-500'}`}>
                              {row.predicted}/100
                            </TableCell>
                            <TableCell className={row.change.startsWith('+') ? 'text-red-400' : 'text-green-400'}>
                              {row.change}
                            </TableCell>
                            <TableCell>{row.confidence}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </main>
      </div>
    </div>
  )
}
