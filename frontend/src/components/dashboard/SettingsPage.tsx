import { useState, useEffect } from "react"
import { Sidebar } from "./Sidebar"
import { TopNav } from "./TopNav"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Bot, 
  Save,
  Github,
  Key,
  Globe
} from "lucide-react"
import { toast } from "sonner"

export function SettingsPage() {
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState({
    name: "Alex Rivers",
    email: "alex@example.com",
    bio: "Lead AI Engineer interested in multi-agent systems.",
    theme: "dark",
    model: "gemini-1.5-flash",
    analysisDepth: 75,
    emailNotifications: true,
    desktopAlerts: true,
    slackIntegration: false,
    apiKey: "••••••••••••••••",
    githubBranch: "main"
  })

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("agentops-settings")
    if (saved) {
      try {
        setSettings(prev => ({ ...prev, ...JSON.parse(saved) }))
      } catch (e) {
        console.error("Failed to parse settings", e)
      }
    }
  }, [])

  const handleSave = () => {
    setLoading(true)
    localStorage.setItem("agentops-settings", JSON.stringify(settings))
    
    // Simulate API call
    setTimeout(() => {
      setLoading(false)
      toast.success("Settings saved successfully!")
    }, 1000)
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      <Sidebar className="no-print" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-y-auto p-6 space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
              <p className="text-muted-foreground">Manage your account, AI preferences, and notification settings.</p>
            </div>
            <Button onClick={handleSave} disabled={loading} className="gap-2">
              {loading ? "Saving..." : <Save size={18} />}
              Save Changes
            </Button>
          </div>

          <div className="grid gap-8 max-w-5xl">
            {/* Profile Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <User className="text-primary" size={20} />
                  <CardTitle>Profile Details</CardTitle>
                </div>
                <CardDescription>Update your personal information and how others see you.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src="https://github.com/shadcn.png" />
                    <AvatarFallback>AR</AvatarFallback>
                  </Avatar>
                  <Button variant="outline" size="sm">Change Avatar</Button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Display Name</Label>
                    <Input 
                      id="name" 
                      value={settings.name} 
                      onChange={e => setSettings({...settings, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      value={settings.email}
                      onChange={e => setSettings({...settings, email: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Input 
                    id="bio" 
                    value={settings.bio}
                    onChange={e => setSettings({...settings, bio: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>

            {/* AI Configuration */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bot className="text-primary" size={20} />
                  <CardTitle>AI Configuration</CardTitle>
                </div>
                <CardDescription>Tailor the analysis engine to your project needs.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Preferred AI Model</Label>
                    <Select 
                      value={settings.model} 
                      onValueChange={v => setSettings({...settings, model: v})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gemini-1.5-flash">Gemini 1.5 Flash (Recommended)</SelectItem>
                        <SelectItem value="gemini-1.5-pro">Gemini 1.5 Pro</SelectItem>
                        <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                        <SelectItem value="deepseek-v3">DeepSeek V3</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Default Branch</Label>
                    <div className="flex items-center gap-2 border rounded-md px-3 bg-muted/30">
                      <Github size={16} className="text-muted-foreground" />
                      <Input 
                        className="border-0 bg-transparent focus-visible:ring-0 px-0 h-9" 
                        value={settings.githubBranch}
                        onChange={e => setSettings({...settings, githubBranch: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex justify-between">
                    <Label>Analysis Depth Intensity</Label>
                    <span className="text-xs text-muted-foreground font-mono">{settings.analysisDepth}%</span>
                  </div>
                  <Slider 
                    value={[settings.analysisDepth]} 
                    max={100} 
                    step={1} 
                    onValueChange={v => setSettings({...settings, analysisDepth: v[0]})}
                  />
                  <p className="text-[10px] text-muted-foreground italic">
                    Higher depth provides deeper insights but may increase analysis time and token usage.
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <Label htmlFor="api-key" className="flex items-center gap-2">
                    <Key size={14} /> Gemini API Key
                  </Label>
                  <Input 
                    id="api-key" 
                    type="password" 
                    value={settings.apiKey}
                    onChange={e => setSettings({...settings, apiKey: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bell className="text-primary" size={20} />
                  <CardTitle>Notifications</CardTitle>
                </div>
                <CardDescription>Choose how you want to be alerted about critical risks.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Email Notifications</Label>
                    <p className="text-xs text-muted-foreground">Receive weekly summary reports via email.</p>
                  </div>
                  <Switch 
                    checked={settings.emailNotifications}
                    onCheckedChange={v => setSettings({...settings, emailNotifications: v})}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Desktop Alerts</Label>
                    <p className="text-xs text-muted-foreground">Show real-time browser notifications for critical vulnerabilities.</p>
                  </div>
                  <Switch 
                    checked={settings.desktopAlerts}
                    onCheckedChange={v => setSettings({...settings, desktopAlerts: v})}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Slack Integration</Label>
                    <p className="text-xs text-muted-foreground">Post analysis summaries to your team Slack channel.</p>
                  </div>
                  <Switch 
                    checked={settings.slackIntegration}
                    onCheckedChange={v => setSettings({...settings, slackIntegration: v})}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Appearance */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Palette className="text-primary" size={20} />
                  <CardTitle>Appearance</CardTitle>
                </div>
                <CardDescription>Customize the interface look and feel.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Interface Theme</Label>
                    <p className="text-xs text-muted-foreground">Switch between light and dark mode.</p>
                  </div>
                  <Select 
                    value={settings.theme}
                    onValueChange={v => setSettings({...settings, theme: v})}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Theme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light Mode</SelectItem>
                      <SelectItem value="dark">Dark Mode</SelectItem>
                      <SelectItem value="system">System Default</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Language</Label>
                    <p className="text-xs text-muted-foreground">System display language.</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Globe size={16} className="text-muted-foreground" />
                    English (US)
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="border-destructive/50">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Shield className="text-destructive" size={20} />
                  <CardTitle className="text-destructive">Danger Zone</CardTitle>
                </div>
                <CardDescription>Irreversible actions for your account.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Reset Analysis Data</Label>
                    <p className="text-xs text-muted-foreground">Wipe all historical charts and cached insights for all repos.</p>
                  </div>
                  <Button variant="destructive" size="sm">Reset Data</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
