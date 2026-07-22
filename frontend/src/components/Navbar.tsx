import { useState, useEffect } from 'react'
import { NavLink, useNavigate, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Settings, LogOut, ChevronDown,
  Bell, Menu, X, Plus, Search
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import CommandPalette from './CommandPalette'

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/library',   label: 'Library' },
  { to: '/workspace', label: 'Workspace' },
  { to: '/memory',    label: 'Memory' },
  { to: '/analytics', label: 'Analytics' },
]

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const { user, isAuthenticated, clearAuth } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileMenuOpen(false)
    setProfileOpen(false)
  }, [location.pathname])

  // Global Cmd+K / Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  function handleLogout() {
    clearAuth()
    navigate('/login')
  }

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 h-[60px] transition-colors duration-200 ${
          isScrolled
            ? 'bg-black/80 backdrop-blur-md border-b border-[var(--border)]'
            : 'bg-black/40 backdrop-blur-md border-b border-transparent'
        }`}
      >
        <nav className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Left: Brand Logo — Solid Filled Square (#FAFAFA) */}
          <Link
            to="/"
            className="flex items-center gap-2 flex-shrink-0 group"
          >
            <div
              className="w-5 h-5 rounded-[5px] shrink-0 transition-transform duration-150 group-hover:scale-105"
              style={{ backgroundColor: '#FAFAFA', border: 'none' }}
            />
            <span className="font-sans text-[15px] font-bold text-[#FAFAFA] tracking-tight">
              Lumina
            </span>
          </Link>

          {/* Center: Desktop Nav Links (Dashboard, Library, Workspace, Memory, Analytics) */}
          <div className="hidden lg:flex items-center gap-7">
            {navItems.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative py-4 text-[13.5px] font-medium transition-colors duration-150 ${
                    isActive
                      ? 'text-[var(--text-primary)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {label}
                    {isActive && (
                      <motion.div
                        layoutId="activeNavIndicator"
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[var(--accent)]"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Right Side CTAs & Actions */}
          <div className="flex items-center gap-3">
            {/* Command Palette Trigger Button */}
            {isAuthenticated && (
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--text-faint)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
                title="Search courses (Cmd+K)"
              >
                <Search className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span className="hidden sm:inline font-reading text-xs">Search...</span>
                <span className="kbd text-[10px]">⌘K</span>
              </button>
            )}

            {!isAuthenticated ? (
              /* Unauthenticated Right Side: Sign in & Sign up */
              <>
                <Link to="/login" className="btn-ghost btn-primary-sm text-[13.5px]">
                  Sign in
                </Link>
                <Link to="/signup" className="btn-primary btn-primary-sm gap-1.5">
                  <span>Sign up</span>
                  <span className="kbd">⌘U</span>
                </Link>
              </>
            ) : (
              /* Authenticated Right Side: Upload PDF button, Notification Bell, Profile Avatar */
              <>
                <Link to="/workspace" className="btn-primary btn-primary-sm hidden sm:inline-flex">
                  <Plus className="w-3.5 h-3.5" />
                  Upload PDF
                </Link>

                <button
                  aria-label="Notifications"
                  className="relative p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                </button>

                <div className="relative">
                  <button
                    id="nav-profile-btn"
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-md hover:bg-[var(--surface-2)] transition-colors"
                  >
                    <div className="w-6 h-6 rounded-md bg-[var(--surface-3)] border border-[var(--border-strong)] flex items-center justify-center text-[11px] font-mono font-semibold text-[var(--text-primary)]">
                      {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-[var(--text-faint)] transition-transform duration-150 ${profileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute right-0 top-full mt-2 w-56 p-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] shadow-[0_12px_32px_rgba(0,0,0,0.6)] z-50 space-y-1"
                      >
                        <div className="px-2.5 py-2 border-b border-[var(--border)] mb-1">
                          <p className="font-sans text-xs font-semibold text-[var(--text-primary)] truncate">
                            {user?.name || 'Account'}
                          </p>
                          <p className="font-mono text-[11px] text-[var(--text-faint)] truncate">
                            {user?.email || ''}
                          </p>
                        </div>

                        <Link
                          to="/settings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 px-2.5 py-2 rounded-md font-sans text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors"
                        >
                          <Settings className="w-3.5 h-3.5 text-[var(--text-faint)]" />
                          Settings
                        </Link>

                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 w-full text-left px-2.5 py-2 rounded-md font-sans text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--error)] hover:bg-[rgba(248,81,73,0.1)] transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5 text-[var(--text-faint)]" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-md text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 top-[60px] bg-black z-40 p-6 flex flex-col justify-between"
            >
              <div className="space-y-5 pt-4">
                {navItems.map(({ to, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `block font-sans text-2xl font-semibold transition-colors ${
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </div>

              <div className="border-t border-[var(--border)] pt-6 space-y-3">
                {!isAuthenticated ? (
                  <>
                    <Link
                      to="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-primary w-full py-3 text-center block"
                    >
                      Sign up
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-outline w-full py-3 text-center block"
                    >
                      Sign in
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/workspace"
                      onClick={() => setMobileMenuOpen(false)}
                      className="btn-primary w-full py-3 text-center block"
                    >
                      Upload Document
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="btn-outline w-full py-3 text-[var(--error)] border-[var(--border)] text-center block"
                    >
                      Sign Out
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </>
  )
}
