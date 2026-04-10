import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PlusCircle, Github, GitBranch, Loader2, CheckCircle2, AlertCircle } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { startAnalysis, pollAnalysis, saveCurrentRepo } from "@/lib/api"
import { useRepo } from "@/context/RepoContext"

export function ConnectRepoDialog() {
  const [open, setOpen]           = useState(false)
  const [url, setUrl]             = useState("")
  const [branch, setBranch]       = useState("main")
  const [status, setStatus]       = useState<"idle"|"starting"|"polling"|"done"|"error">("idle")
  const [statusMsg, setStatusMsg] = useState("")
  const { setAnalysis }           = useRepo()

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url) return
    setStatus("starting")
    setStatusMsg("Connecting to repository…")
    try {
      const { repo_id } = await startAnalysis({ repo_url: url, branch })
      setStatus("polling")
      setStatusMsg("Cloning & analysing — this may take 1–2 minutes…")
      const result = await pollAnalysis(repo_id, (partial) => {
        if (partial.status === "running") setStatusMsg("Analysis in progress…")
      })
      saveCurrentRepo(repo_id, url)
      setAnalysis(result, repo_id, url)
      setStatus("done")
      setStatusMsg("Analysis complete!")
      toast({ title: "✅ Analysis Complete", description: `${url} analysed successfully.` })
      setTimeout(() => { setOpen(false); setStatus("idle"); setUrl(""); setBranch("main") }, 1200)
    } catch (err: any) {
      setStatus("error")
      setStatusMsg(err.message || "Analysis failed.")
      toast({ title: "❌ Error", description: err.message, variant: "destructive" })
    }
  }

  const isRunning = status === "starting" || status === "polling"

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!isRunning) setOpen(v) }}>
      <DialogTrigger asChild>
        <Button variant="default" className="gap-2 bg-primary hover:bg-primary/90">
          <PlusCircle size={18} /><span>New Analysis</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[440px]">
        <form onSubmit={handleConnect}>
          <DialogHeader>
            <DialogTitle>Connect Repository</DialogTitle>
            <DialogDescription>
              Enter a public GitHub / GitLab URL. The backend clones it, runs PyDriller + Radon,
              and generates an AI summary via LangChain.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="url">Repository URL</Label>
              <div className="relative">
                <Github className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <Input id="url" placeholder="https://github.com/org/repo" className="pl-10"
                  value={url} onChange={(e) => setUrl(e.target.value)} disabled={isRunning} required />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="branch">Branch</Label>
              <div className="relative">
                <GitBranch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <Input id="branch" placeholder="main" className="pl-10"
                  value={branch} onChange={(e) => setBranch(e.target.value)} disabled={isRunning} />
              </div>
            </div>
            {status !== "idle" && (
              <div className={`flex items-center gap-2 text-sm p-3 rounded-md ${
                status === "error" ? "bg-destructive/10 text-destructive" :
                status === "done"  ? "bg-green-500/10 text-green-500" : "bg-muted text-muted-foreground"}`}>
                {isRunning       && <Loader2 size={16} className="animate-spin shrink-0" />}
                {status === "done"  && <CheckCircle2 size={16} className="shrink-0" />}
                {status === "error" && <AlertCircle  size={16} className="shrink-0" />}
                <span>{statusMsg}</span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isRunning || !url} className="w-full">
              {isRunning ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analysing…</> : "Start Analysis"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
