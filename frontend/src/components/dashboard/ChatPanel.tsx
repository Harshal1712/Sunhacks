import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Send, Bot, User, Loader2 } from "lucide-react"
import { sendChatMessage, ChatMessage } from "@/lib/api"
import { useRepo } from "@/context/RepoContext"

export function ChatPanel() {
  const { analysisData } = useRepo()
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: analysisData
        ? `I've analysed **${analysisData.repo_url}**. Health score: ${analysisData.metrics.overall_health_score}/100, ${analysisData.metrics.critical_files_count} critical files. Ask me anything about the codebase.`
        : "Connect a repository using **New Analysis** to get started. I'll analyse it with PyDriller + Radon and answer questions about code health, risk, and tech debt." }
  ])
  const [input, setInput]     = useState("")
  const [loading, setLoading] = useState(false)
  const bottomRef             = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Update welcome message when repo changes
  useEffect(() => {
    if (analysisData) {
      setMessages([{
        role: "assistant",
        content: `Repository **${analysisData.repo_url}** analysed ✅\nHealth score: **${analysisData.metrics.overall_health_score}/100** | Critical files: **${analysisData.metrics.critical_files_count}** | Contributors: **${analysisData.metrics.active_contributors}**\n\nAsk me anything about the codebase!`
      }])
    }
  }, [analysisData?.repo_url])

  const send = async () => {
    const msg = input.trim()
    if (!msg || loading) return
    setInput("")
    const userMsg: ChatMessage = { role: "user", content: msg }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)
    try {
      const { reply } = await sendChatMessage(msg, [...messages, userMsg], analysisData ?? undefined)
      setMessages(prev => [...prev, { role: "assistant", content: reply }])
    } catch (err: any) {
      setMessages(prev => [...prev, { role: "assistant", content: `Error: ${err.message}` }])
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <Bot size={20} className="text-primary" />
          Agent Assistant
          {analysisData && (
            <span className="ml-auto text-xs font-normal text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">
              Live
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0 ${
              m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
              {m.role === "user" ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`p-3 rounded-lg max-w-[80%] text-sm whitespace-pre-wrap ${
              m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="p-2 rounded-full h-8 w-8 flex items-center justify-center bg-muted shrink-0">
              <Bot size={16} />
            </div>
            <div className="p-3 rounded-lg bg-muted flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 size={14} className="animate-spin" /> Thinking…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </CardContent>
      <div className="p-4 border-t flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          placeholder={analysisData ? "Ask about your codebase…" : "Connect a repo first…"}
          disabled={loading}
          className="flex-1 bg-muted px-3 py-2 rounded-md text-sm border-none focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
        />
        <Button size="icon" onClick={send} disabled={loading || !input.trim()}>
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </Button>
      </div>
    </Card>
  )
}
