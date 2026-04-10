import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { 
  LayoutDashboard, 
  Activity, 
  AlertTriangle, 
  Settings, 
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  FileText
} from "lucide-react"
import { useState } from "react"
import { Link, useLocation } from "react-router-dom"

interface SidebarProps {
  className?: string
}

export function Sidebar({ className }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  const menuItems = [
    { title: "Dashboard", icon: LayoutDashboard, path: "/" },
    { title: "Developer Health", icon: Activity, path: "/health" },
    { title: "File Risk", icon: AlertTriangle, path: "/risk" },
    { title: "Tech Debt", icon: MessageSquare, path: "/tech-debt" },
    { title: "Business Report", icon: FileText, path: "/report" },
    { title: "Settings", icon: Settings, path: "/settings" },
  ]

  return (
    <div className={cn(
      "relative flex flex-col border-r bg-card transition-all duration-300",
      collapsed ? "w-16" : "w-64",
      className
    )}>
      <div className="flex h-16 items-center border-b px-4">
        {!collapsed && <span className="text-xl font-bold">AgentOps</span>}
        <Button 
          variant="ghost" 
          size="icon" 
          className="ml-auto"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>
      <div className="flex-1 space-y-2 p-2">
        {menuItems.map((item) => (
          <Link key={item.title} to={item.path}>
            <Button
              variant={location.pathname === item.path ? "secondary" : "ghost"}
              className={cn(
                "w-full justify-start gap-3",
                collapsed ? "px-2" : "px-4"
              )}
            >
              <item.icon size={20} />
              {!collapsed && <span>{item.title}</span>}
            </Button>
          </Link>
        ))}
      </div>
    </div>
  )
}
