import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Search,
  Bell,
  LogOut,
  User as UserIcon,
  ChevronDown
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { CommandPalette } from './ui/CommandPalette'
import { Button } from './ui/button'

interface NavbarProps {
  onUploadClick?: () => void
}

export default function Navbar(_props: NavbarProps = {}) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const isAuthenticated = Boolean(user)

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    if (path === '/dashboard') return location.pathname === '/dashboard'
    return location.pathname.startsWith(path)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sampleNotifications = [
    {
      id: '1',
      title: 'Course Generated Successfully',
      desc: 'Transformer Architectures knowledge graph is ready.',
      time: '10m ago'
    },
    {
      id: '2',
      title: 'Active Recall Streak',
      desc: 'You reached a 3-day study streak! Keep going.',
      time: '1h ago'
    },
    {
      id: '3',
      title: 'AI Engine Operational',
      desc: 'Gemini 2.0 & Groq router updated to latest build.',
      time: '1d ago'
    }
  ]

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-zinc-200/80 bg-white/90 backdrop-blur-md transition-all shadow-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 font-sans text-xs">
          
          {/* Left Brand Mark & Contextual Navigation Links */}
          <div className="flex items-center gap-8">
            {/* Universal Logo - Always navigates to public Landing Page (/) */}
            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
              <div className="h-8 w-8 rounded-xl bg-zinc-950 text-white flex items-center justify-center font-bold text-sm shadow-sm transition-transform group-hover:scale-105">
                ✦
              </div>
              <span className="text-base font-extrabold tracking-tight text-zinc-950 group-hover:text-zinc-800 transition-colors">
                Lumina AI
              </span>
            </Link>

            {/* Contextual Navigation Links */}
            <nav className="hidden md:flex items-center gap-6 font-medium text-zinc-500">
              {isAuthenticated ? (
                /* Authenticated Ecosystem Links */
                <>
                  <Link
                    to="/dashboard"
                    className={`transition-colors hover:text-zinc-950 ${
                      isActive('/dashboard') ? 'text-zinc-950 font-semibold' : ''
                    }`}
                  >
                    Home
                  </Link>

                  <Link
                    to="/workspace"
                    className={`transition-colors hover:text-zinc-950 ${
                      isActive('/workspace') ? 'text-zinc-950 font-semibold' : ''
                    }`}
                  >
                    Workspace
                  </Link>

                  <Link
                    to="/library"
                    className={`transition-colors hover:text-zinc-950 ${
                      isActive('/library') ? 'text-zinc-950 font-semibold' : ''
                    }`}
                  >
                    Library
                  </Link>

                  <Link
                    to="/analytics"
                    className={`transition-colors hover:text-zinc-950 ${
                      isActive('/analytics') ? 'text-zinc-950 font-semibold' : ''
                    }`}
                  >
                    Telemetry
                  </Link>

                  <Link
                    to="/settings"
                    className={`transition-colors hover:text-zinc-950 ${
                      isActive('/settings') ? 'text-zinc-950 font-semibold' : ''
                    }`}
                  >
                    Settings
                  </Link>
                </>
              ) : (
                /* Unauthenticated Marketing Links */
                <>
                  <a href="#features" className="transition-colors hover:text-zinc-950">
                    Features
                  </a>
                  <a href="#solutions" className="transition-colors hover:text-zinc-950">
                    Solutions
                  </a>
                  <a href="#pricing" className="transition-colors hover:text-zinc-950">
                    Pricing
                  </a>
                  <a href="#docs" className="transition-colors hover:text-zinc-950">
                    Docs
                  </a>
                  <a href="#about" className="transition-colors hover:text-zinc-950">
                    About
                  </a>
                </>
              )}
            </nav>
          </div>

          {/* Right Actions & Utilities */}
          <div className="flex items-center gap-3">
            {/* Linear / Cursor Style Global Command Search Trigger */}
            <button
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-zinc-200/90 bg-zinc-50/80 hover:bg-zinc-100/80 text-zinc-400 hover:text-zinc-950 transition-all shadow-subtle text-xs"
            >
              <Search className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline font-normal text-zinc-500">
                {isAuthenticated ? "Search workspace..." : "Search docs & features..."}
              </span>
              <kbd className="font-mono text-[10px] font-semibold bg-white text-zinc-500 px-1.5 py-0.5 rounded border border-zinc-200/90 shadow-subtle">
                ⌘K
              </kbd>
            </button>

            {isAuthenticated ? (
              /* Authenticated User Utilities */
              <>
                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setNotificationsOpen(!notificationsOpen)
                      setProfileOpen(false)
                    }}
                    className="p-2 rounded-xl border border-transparent text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100/80 transition-all relative"
                    title="Notifications"
                  >
                    <Bell className="h-4 w-4" />
                    <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-zinc-950" />
                  </button>

                  {/* Notifications Popover Dropdown */}
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-zinc-200/90 bg-white p-3 shadow-dropdown space-y-2 z-50 text-xs font-sans">
                      <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                        <span className="font-bold text-zinc-950">Notifications</span>
                        <span className="text-[10px] text-zinc-400 font-mono">3 New</span>
                      </div>

                      <div className="space-y-1.5 max-h-64 overflow-y-auto">
                        {sampleNotifications.map((n) => (
                          <div key={n.id} className="p-2.5 rounded-xl hover:bg-zinc-50 border border-zinc-100/80 space-y-0.5 transition-colors">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-zinc-900 truncate">{n.title}</span>
                              <span className="text-[10px] text-zinc-400 shrink-0">{n.time}</span>
                            </div>
                            <p className="text-[11px] text-zinc-500 leading-snug">{n.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Menu Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setProfileOpen(!profileOpen)
                      setNotificationsOpen(false)
                    }}
                    className="flex items-center gap-1.5 p-1 rounded-xl hover:bg-zinc-100/80 transition-all border border-transparent"
                  >
                    <div className="h-7 w-7 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-mono font-semibold text-xs shadow-sm">
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-zinc-400 hidden sm:block" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-zinc-200/90 bg-white p-1.5 shadow-dropdown space-y-1 z-50 text-xs font-sans">
                      <div className="px-3 py-2 border-b border-zinc-100 space-y-0.5">
                        <p className="font-bold text-zinc-950 truncate">{user?.name || 'User'}</p>
                        <p className="text-[11px] text-zinc-500 truncate">{user?.email || 'user@lumina.ai'}</p>
                      </div>

                      <Link
                        to="/settings"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 transition-colors"
                      >
                        <UserIcon className="h-3.5 w-3.5 text-zinc-500" />
                        <span>Profile & Settings</span>
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-red-50 text-red-600 transition-colors"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* Unauthenticated Actions */
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="font-semibold text-xs text-zinc-600 hover:text-zinc-950">
                    Sign In
                  </Button>
                </Link>

                <Link to="/signup">
                  <Button size="sm" className="font-semibold text-xs gap-1 shadow-button-primary">
                    <span>Get Started</span>
                  </Button>
                </Link>
              </>
            )}

          </div>

        </div>
      </header>

      {/* Global Command Search Palette (Cursor / Linear style) */}
      <CommandPalette isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
