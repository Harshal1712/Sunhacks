import { Sidebar } from "@/components/dashboard/Sidebar"
import { TopNav } from "@/components/dashboard/TopNav"
import { MetricCards } from "@/components/dashboard/MetricCards"
import { TrendCharts } from "@/components/dashboard/TrendCharts"
import { ChatPanel } from "@/components/dashboard/ChatPanel"
import { DeveloperStress } from "@/components/dashboard/DeveloperStress"
import { FileRiskHeatmap } from "@/components/dashboard/FileRiskHeatmap"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const bugData = [
  { name: "Week 1", new: 12, fixed: 8, recurring: 3 },
  { name: "Week 2", new: 9, fixed: 11, recurring: 2 },
  { name: "Week 3", new: 15, fixed: 7, recurring: 5 },
  { name: "Week 4", new: 8, fixed: 13, recurring: 1 },
  { name: "Week 5", new: 11, fixed: 9, recurring: 4 },
  { name: "Week 6", new: 6, fixed: 14, recurring: 2 },
  { name: "Week 7", new: 14, fixed: 6, recurring: 6 },
  { name: "Week 8", new: 7, fixed: 15, recurring: 1 },
]

export default function Index() {
  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      <Sidebar className="no-print" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="no-print">
          <TopNav />
        </div>
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Observer Dashboard</h1>
              <p className="text-muted-foreground">Real-time insights into your AI agent operations and developer health.</p>
            </div>
          </div>

          <MetricCards />

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-6">
              <TrendCharts />
              <div className="grid gap-6 md:grid-cols-2">
                <DeveloperStress />
                <FileRiskHeatmap />
              </div>
              
              {/* Bug Pattern Analysis Section */}
              <Card className="bg-card">
                <CardHeader>
                  <CardTitle>Bug Pattern Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={bugData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                        <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: "#1a1a1a", border: "1px solid #333" }}
                          itemStyle={{ color: "#fff" }}
                        />
                        <Legend />
                        <Bar dataKey="new" name="New Bugs" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="fixed" name="Fixed Bugs" fill="#22c55e" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="recurring" name="Recurring Bugs" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-6">
                    <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20 px-3 py-1">
                      Recurring bugs up 40% this month
                    </Badge>
                    <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20 px-3 py-1">
                      Fix rate improving
                    </Badge>
                    <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20 px-3 py-1">
                      Auth module has 60% of all bugs
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-4">
              <ChatPanel />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
