import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ArrowRight } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

const NAV_LINKS = [
  { id: 'features', label: 'Product' },
  { id: 'use-cases', label: 'Use Cases' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'faq', label: 'FAQ' },
]

export default function LandingNavbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { rootMargin: '-80px 0px -40% 0px', threshold: 0.1 }
    )

    NAV_LINKS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  const scrollToAnchor = (id: string) => {
    setMobileMenuOpen(false)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 h-[60px] transition-colors duration-200 ${
        isScrolled
          ? 'bg-black/80 backdrop-blur-md border-b border-[var(--border)]'
          : 'bg-black/40 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <nav className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
        {/* Left: Brand Logo — Solid Filled Square */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
          <div className="w-5 h-5 rounded-[5px] bg-[#FAFAFA] transition-transform duration-150 group-hover:scale-105" />
          <span className="font-sans text-[15px] font-bold text-[#FAFAFA] tracking-tight">
            Lumina
          </span>
        </Link>

        {/* Center: Desktop Marketing Nav Links */}
        <div className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map(({ id, label }) => {
            const isActive = activeSection === id
            return (
              <button
                key={id}
                onClick={() => scrollToAnchor(id)}
                className={`relative py-4 text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-[var(--text-primary)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {label}
                {isActive && (
                  <motion.div
                    layoutId="activeLandingNavIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[1px] bg-[var(--accent)] translate-y-[6px]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Right Side: Auth-Aware CTA */}
        <div className="flex items-center gap-3">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn-ghost btn-primary-sm text-[13.5px]">
                Sign in
              </Link>
              <Link to="/signup" className="btn-primary btn-primary-sm gap-1.5">
                <span>Get started</span>
                <span className="kbd">⌘U</span>
              </Link>
            </>
          ) : (
            <Link to="/dashboard" className="btn-primary btn-primary-sm gap-1.5">
              <span>Go to Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5 text-black" />
            </Link>
          )}

          {/* Mobile Hamburger Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-md text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Full Screen Menu Overlay */}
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
              {NAV_LINKS.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => scrollToAnchor(id)}
                  className="block w-full text-left font-sans text-2xl font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                >
                  {label}
                </button>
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
                    Get started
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
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary w-full py-3 text-center block"
                >
                  Go to Dashboard
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
