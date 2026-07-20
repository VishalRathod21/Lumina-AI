import { useState } from 'react'
import {
  User,
  Save,
  Shield,
  Cpu,
  Palette,
  Bell,
  CreditCard,
  Key,
  Sliders,
  Lock,
  Share2,
  Smartphone,
  Trash2,
  Plus,
  Sparkles
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Progress } from '../components/ui/progress'
import { motion, AnimatePresence } from 'framer-motion'

export default function SettingsPage() {
  const { user, setUser } = useAuthStore()

  // Active Tab: 'profile' | 'workspace' | 'theme' | 'notifications' | 'billing' | 'apikeys' | 'aiprefs' | 'security' | 'apps' | 'sessions'
  const [activeTab, setActiveTab] = useState<
    'profile' | 'workspace' | 'theme' | 'notifications' | 'billing' | 'apikeys' | 'aiprefs' | 'security' | 'apps' | 'sessions'
  >('profile')

  // Profile Form State
  const [name, setName] = useState(user?.name || 'Vishal R')
  const [email, setEmail] = useState(user?.email || 'vishal@lumina.ai')
  const [role, setRole] = useState('Lead AI Engineer & Learner')
  const [bio, setBio] = useState('Synthesizing complex technical docs into interactive masterclasses using LLM agents.')
  const [saved, setSaved] = useState(false)
 
  // Preferences State
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('light')
  const [modelChoice, setModelChoice] = useState('gemini-2.0-flash')
  const [aiDetailLevel, setAiDetailLevel] = useState('comprehensive')
  const [recallFreq, setRecallFreq] = useState('high')

  // Notification Toggles
  const [notifs, setNotifs] = useState({
    courseComplete: true,
    dailyStreak: true,
    weeklyReport: false,
    securityAlerts: true
  })

  // Connected Apps Toggles
  const [connectedApps, setConnectedApps] = useState({
    notion: true,
    googleDrive: true,
    linear: false,
    github: true
  })

  // API Keys state
  const [apiKeys, setApiKeys] = useState([
    { id: '1', name: 'CLI Development Token', key: 'cai_live_89f...3a92', created: '2026-07-10', lastUsed: '2 hours ago' },
    { id: '2', name: 'Production RAG API', key: 'cai_live_12a...9b41', created: '2026-06-28', lastUsed: 'Just now' }
  ])

  const [toastText, setToastText] = useState('Settings saved successfully!')

  const showToast = (msg: string) => {
    setToastText(msg)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    if (user) {
      setUser({ ...user, name, email })
    }
    showToast('Settings saved successfully!')
  }

  const handleCreateApiKey = () => {
    const newKey = {
      id: Date.now().toString(),
      name: `New Integration Token #${apiKeys.length + 1}`,
      key: `cai_live_${Math.random().toString(36).substring(2, 9)}...${Math.random().toString(36).substring(2, 6)}`,
      created: new Date().toISOString().split('T')[0],
      lastUsed: 'Never'
    }
    setApiKeys([...apiKeys, newKey])
    showToast('New API key generated!')
  }

  const handleDeleteApiKey = (id: string) => {
    setApiKeys(apiKeys.filter((k) => k.id !== id))
    showToast('API key revoked.')
  }

  const menuSections = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'workspace', label: 'Workspace', icon: Cpu },
    { id: 'theme', label: 'Theme & OS', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'billing', label: 'Billing & Quota', icon: CreditCard },
    { id: 'apikeys', label: 'API Keys', icon: Key },
    { id: 'aiprefs', label: 'AI Preferences', icon: Sliders },
    { id: 'security', label: 'Security & 2FA', icon: Lock },
    { id: 'apps', label: 'Connected Apps', icon: Share2 },
    { id: 'sessions', label: 'Active Sessions', icon: Smartphone }
  ] as const

  return (
    <div className="space-y-10 font-sans text-xs">
      
      {/* 1. Header */}
      <div className="border-b border-zinc-200/80 pb-6 space-y-1">
        <Badge variant="secondary" className="gap-1 mb-2 bg-zinc-950 text-white border-zinc-950">
          <Shield className="h-3 w-3" />
          <span>System Preferences</span>
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950">
          Lumina AI OS Settings
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed">
          Manage learner profile, AI synthesis engine defaults, API credentials, billing, and connected integrations.
        </p>
      </div>

      {/* 2. Settings Grid (Left Navigation + Right Card Canvas) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sticky Navigation Menu */}
        <aside className="lg:col-span-3 space-y-1 bg-zinc-50/50 p-2 rounded-2xl border border-zinc-200/80 sticky top-24">
          {menuSections.map((sec) => {
            const Icon = sec.icon
            const isActive = activeTab === sec.id

            return (
              <button
                key={sec.id}
                onClick={() => setActiveTab(sec.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-zinc-950 text-white shadow-subtle'
                    : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-zinc-400'}`} />
                <span>{sec.label}</span>
              </button>
            )
          })}
        </aside>

        {/* Right Content Area */}
        <main className="lg:col-span-9 space-y-8">
          
          {/* PROFILE SECTION */}
          {activeTab === 'profile' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-950">Learner Profile</h3>
                  <p className="text-xs text-zinc-500 font-normal">Personal credentials and workspace display name.</p>
                </div>
                <Badge variant="outline">User ID: usr_994201</Badge>
              </div>

              {/* Initials / Avatar */}
              <div className="flex items-center gap-4 pt-2">
                <div className="h-16 w-16 rounded-2xl bg-zinc-950 text-white font-mono text-xl font-bold flex items-center justify-center shadow-subtle shrink-0">
                  {name.split(' ').map((n) => n[0]).join('')}
                </div>
                <div className="space-y-1">
                  <div className="font-bold text-sm text-zinc-950">{name}</div>
                  <div className="text-xs text-zinc-500 font-mono">{email}</div>
                  <Button variant="outline" size="sm" className="h-7 text-[11px] font-semibold mt-1">
                    Upload Avatar Image
                  </Button>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4 pt-4 border-t border-zinc-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Full Name</label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Email Address</label>
                    <Input value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Role & Specialization</label>
                  <Input value={role} onChange={(e) => setRole(e.target.value)} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    className="w-full p-3 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:border-zinc-950"
                  />
                </div>

                <div className="flex items-center gap-3 pt-4">
                  <Button type="submit" className="gap-2 font-semibold">
                    <Save className="h-4 w-4" />
                    <span>Save Changes</span>
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* WORKSPACE SECTION */}
          {activeTab === 'workspace' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-950">AI Workspace Settings</h3>
                  <p className="text-xs text-zinc-500 font-normal">Configure default LLM processing engines and storage quotas.</p>
                </div>
                <Badge variant="secondary" className="bg-emerald-100 text-emerald-900 border-emerald-200">
                  Engine: Online
                </Badge>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Workspace Title</label>
                  <Input defaultValue="Personal Lumina AI Studio" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Default LLM Synthesis Model</label>
                  <select
                    value={modelChoice}
                    onChange={(e) => setModelChoice(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs font-semibold bg-white focus:outline-none focus:border-zinc-950"
                  >
                    <option value="gemini-2.0-flash">Gemini 2.0 Flash (Recommended • Ultra Low Latency)</option>
                    <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep Context • 2M Token Window)</option>
                    <option value="groq-llama-3">Groq Llama-3 70B (High Speed Active Recall)</option>
                  </select>
                </div>

                {/* Storage Quota Widget */}
                <div className="p-5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-3 pt-4">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-zinc-950 font-bold">Document Vector Storage Quota</span>
                    <span className="text-zinc-500 font-mono">1.4 GB / 10.0 GB</span>
                  </div>
                  <Progress value={14} className="h-2" />
                  <p className="text-[11px] text-zinc-500 font-normal">
                    14 documents indexed with full RAG vector embeddings.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* THEME SECTION */}
          {activeTab === 'theme' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="border-b border-zinc-100 pb-4 space-y-1">
                <h3 className="text-xl font-bold text-zinc-950">Appearance & Typography</h3>
                <p className="text-xs text-zinc-500 font-normal">Customize monochrome themes and reader readability scale.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Interface Theme</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'light', name: 'Monochrome Light', desc: 'Pure white canvas & high-contrast zinc' },
                      { id: 'dark', name: 'Midnight Dark', desc: 'Deep zinc slate for nighttime studying' },
                      { id: 'system', name: 'System OS', desc: 'Automatically match device settings' }
                    ].map((th) => (
                      <div
                        key={th.id}
                        onClick={() => setThemeMode(th.id as any)}
                        className={`p-4 rounded-2xl border cursor-pointer space-y-1 transition-all ${
                          themeMode === th.id
                            ? 'border-zinc-950 bg-zinc-950 text-white shadow-subtle'
                            : 'border-zinc-200 bg-white text-zinc-950 hover:border-zinc-300'
                        }`}
                      >
                        <div className="font-bold text-xs">{th.name}</div>
                        <div className={`text-[10px] ${themeMode === th.id ? 'text-zinc-400' : 'text-zinc-500'}`}>
                          {th.desc}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* NOTIFICATIONS SECTION */}
          {activeTab === 'notifications' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="border-b border-zinc-100 pb-4 space-y-1">
                <h3 className="text-xl font-bold text-zinc-950">Notification Preferences</h3>
                <p className="text-xs text-zinc-500 font-normal">Manage course generation alerts and active recall reminders.</p>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'courseComplete', title: 'Course Generation Alerts', desc: 'Receive instant push/email when document parsing completes.' },
                  { key: 'dailyStreak', title: 'Daily Active Recall Streak Reminders', desc: 'Get daily reminders to keep up your learning velocity.' },
                  { key: 'weeklyReport', title: 'Weekly Telemetry Summary', desc: 'Receive a summary of concepts mastered every Sunday.' },
                  { key: 'securityAlerts', title: 'Security & Sign-in Alerts', desc: 'Get notified of any new session logins.' }
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 rounded-2xl border border-zinc-100 bg-zinc-50/50">
                    <div className="space-y-0.5">
                      <div className="font-bold text-zinc-950 text-xs">{item.title}</div>
                      <div className="text-[11px] text-zinc-500">{item.desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={(notifs as any)[item.key]}
                      onChange={(e) => setNotifs({ ...notifs, [item.key]: e.target.checked })}
                      className="h-4 w-4 rounded border-zinc-300 text-zinc-950 focus:ring-zinc-950 cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* BILLING SECTION */}
          {activeTab === 'billing' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-950">Billing & Quota Plan</h3>
                  <p className="text-xs text-zinc-500 font-normal">Manage your subscription, LLM generation credits, and payment methods.</p>
                </div>
                <Badge variant="default" className="bg-zinc-950 text-white font-mono text-[10px]">
                  PRO BUILDER TIER
                </Badge>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-2">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">AI Generation Credits</div>
                  <div className="text-2xl font-extrabold text-zinc-950 font-mono">4,850 / 5,000</div>
                  <Progress value={97} className="h-1.5" />
                  <div className="text-[10px] text-zinc-500 font-mono pt-1">Resets on Aug 1, 2026</div>
                </div>

                <div className="p-5 rounded-2xl border border-zinc-200 bg-zinc-50 space-y-2">
                  <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Active Payment Method</div>
                  <div className="text-sm font-bold text-zinc-950 flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-zinc-950" />
                    <span>Visa ending in 4242</span>
                  </div>
                  <div className="text-[10px] text-zinc-500 font-mono">Expires 12/28</div>
                  <Button variant="outline" size="sm" className="h-7 text-[11px] mt-1 font-semibold">
                    Update Card
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* API KEYS SECTION */}
          {activeTab === 'apikeys' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-950">API Keys & Tokens</h3>
                  <p className="text-xs text-zinc-500 font-normal">Personal access keys for the Lumina AI CLI and custom integrations.</p>
                </div>
                <Button onClick={handleCreateApiKey} size="sm" className="gap-1.5 font-semibold text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create Secret Key</span>
                </Button>
              </div>

              <div className="space-y-3">
                {apiKeys.map((k) => (
                  <div key={k.id} className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/60 flex items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="font-bold text-zinc-950 text-xs">{k.name}</div>
                      <div className="text-xs font-mono text-zinc-500">{k.key}</div>
                      <div className="text-[10px] text-zinc-400 font-mono">Created {k.created} • Last used {k.lastUsed}</div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeleteApiKey(k.id)}
                        className="p-1.5 rounded-xl text-zinc-400 hover:bg-zinc-200 hover:text-red-600 transition-colors"
                        title="Revoke Key"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* AI PREFERENCES SECTION */}
          {activeTab === 'aiprefs' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="border-b border-zinc-100 pb-4 space-y-1">
                <h3 className="text-xl font-bold text-zinc-950">AI Synthesis Preferences</h3>
                <p className="text-xs text-zinc-500 font-normal">Fine-tune chapter depth, recall frequency, and RAG chunking parameters.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Course Generation Detail Level</label>
                  <select
                    value={aiDetailLevel}
                    onChange={(e) => setAiDetailLevel(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs font-semibold bg-white focus:outline-none focus:border-zinc-950"
                  >
                    <option value="concise">Concise Overview (Short 3-module summary)</option>
                    <option value="comprehensive">Comprehensive Masterclass (4-6 deep modules with quiz assessments)</option>
                    <option value="academic">Academic Rigor (Includes full formula derivations & proof callouts)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Active Recall Quiz Frequency</label>
                  <select
                    value={recallFreq}
                    onChange={(e) => setRecallFreq(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-zinc-200 text-xs font-semibold bg-white focus:outline-none focus:border-zinc-950"
                  >
                    <option value="high">High (Assessment Quiz after every module)</option>
                    <option value="medium">Medium (Assessment Quiz every 2 modules)</option>
                    <option value="low">Low (Final Course Exam only)</option>
                  </select>
                </div>
              </div>
            </Card>
          )}

          {/* SECURITY SECTION */}
          {activeTab === 'security' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="border-b border-zinc-100 pb-4 space-y-1">
                <h3 className="text-xl font-bold text-zinc-950">Security & Authentication</h3>
                <p className="text-xs text-zinc-500 font-normal">Two-factor authentication and password updates.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl border border-zinc-200 bg-zinc-50">
                  <div className="space-y-0.5">
                    <div className="font-bold text-zinc-950 text-xs">Two-Factor Authentication (2FA)</div>
                    <div className="text-[11px] text-zinc-500">Protect your account with Google Authenticator or YubiKey.</div>
                  </div>
                  <Badge variant="default" className="bg-emerald-600 text-white font-mono text-[10px]">
                    ENABLED
                  </Badge>
                </div>

                <div className="p-4 rounded-2xl border border-zinc-200 bg-white space-y-3">
                  <div className="font-bold text-zinc-950 text-xs">Change Password</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input type="password" placeholder="Current Password" />
                    <Input type="password" placeholder="New Password" />
                  </div>
                  <Button size="sm" className="font-semibold text-xs">
                    Update Password
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* CONNECTED APPS SECTION */}
          {activeTab === 'apps' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="border-b border-zinc-100 pb-4 space-y-1">
                <h3 className="text-xl font-bold text-zinc-950">Connected Workspace Apps</h3>
                <p className="text-xs text-zinc-500 font-normal">Integrate document sources and export targets.</p>
              </div>

              <div className="space-y-3">
                {[
                  { key: 'notion', name: 'Notion Workspace', desc: 'Sync masterclasses and flashcard decks to Notion pages.' },
                  { key: 'googleDrive', name: 'Google Drive', desc: 'Automatically import PDFs and slide decks for course synthesis.' },
                  { key: 'linear', name: 'Linear', desc: 'Export study tasks and active recall review goals.' },
                  { key: 'github', name: 'GitHub Repositories', desc: 'Parse READMEs and codebase docs into developer courses.' }
                ].map((app) => (
                  <div key={app.key} className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50/60 flex items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="font-bold text-zinc-950 text-xs">{app.name}</div>
                      <div className="text-[11px] text-zinc-500">{app.desc}</div>
                    </div>
                    <Button
                      variant={(connectedApps as any)[app.key] ? 'outline' : 'default'}
                      size="sm"
                      onClick={() => setConnectedApps({ ...connectedApps, [app.key]: !(connectedApps as any)[app.key] })}
                      className="font-semibold text-xs"
                    >
                      {(connectedApps as any)[app.key] ? 'Disconnect' : 'Connect'}
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* SESSIONS SECTION */}
          {activeTab === 'sessions' && (
            <Card className="p-6 sm:p-8 space-y-6 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-950">Active Browser Sessions</h3>
                  <p className="text-xs text-zinc-500 font-normal">Devices currently logged into your Lumina AI workspace.</p>
                </div>
                <Button variant="outline" size="sm" className="text-xs text-red-600 border-red-200 hover:bg-red-50">
                  Revoke All Other Sessions
                </Button>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl border border-zinc-200 bg-zinc-50 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-bold text-zinc-950 text-xs flex items-center gap-2">
                      <span>Ubuntu Linux • Chrome</span>
                      <Badge variant="secondary" className="bg-emerald-100 text-emerald-900 border-emerald-200 text-[10px]">
                        Current Session
                      </Badge>
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500">IP: 192.168.1.42 • Mumbai, India</div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-zinc-200 bg-white flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-bold text-zinc-950 text-xs">MacBook Pro • Safari</div>
                    <div className="text-[11px] font-mono text-zinc-500">IP: 49.36.12.180 • Active 2 hours ago</div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-xs text-zinc-500 hover:text-red-600">
                    Sign Out
                  </Button>
                </div>
              </div>
            </Card>
          )}

        </main>

      </div>

      {/* Floating Save Toast */}
      <AnimatePresence>
        {saved && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl border border-zinc-200 bg-white text-zinc-950 font-sans text-xs font-semibold shadow-modal flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4 text-zinc-950" />
            <span>{toastText}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
