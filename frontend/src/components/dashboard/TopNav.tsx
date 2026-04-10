import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Bell, Search, User } from "lucide-react"
import { ConnectRepoDialog } from "./ConnectRepoDialog"

export function TopNav() {
  return (
    <div className="flex h-16 items-center border-b bg-card px-6">
      <div className="flex w-full items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input 
            type="text" 
            placeholder="Search agents, files, or alerts..."
            className="w-full bg-muted/50 rounded-md border-none pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="ml-auto flex items-center gap-3">
          <ConnectRepoDialog />
          <Button variant="ghost" size="icon" className="relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
          </Button>
          <div className="flex items-center gap-3 pl-2 border-l">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium">Alex Developer</p>
              <p className="text-xs text-muted-foreground">Lead Engineer</p>
            </div>
            <Button variant="ghost" size="icon" className="rounded-full bg-muted">
              <User size={20} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
