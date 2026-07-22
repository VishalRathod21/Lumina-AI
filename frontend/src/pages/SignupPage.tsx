import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { signup } from '../api/auth'

export default function SignupPage() {
  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await signup(name, email, password)
      setAuth(res.user, res.access_token)
      navigate('/workspace')
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? 'Could not create account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center p-4 bg-black font-sans text-[var(--text-primary)]">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[400px] space-y-6"
      >
        {/* Header Logo & Title */}
        <div className="text-center space-y-3">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-5 h-5 rounded-[5px] bg-[#FAFAFA] transition-transform duration-150 group-hover:scale-105" />
            <span className="font-sans text-base font-bold text-[#FAFAFA] tracking-tight">
              Lumina
            </span>
          </Link>
          <h1 className="font-sans text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Create an account
          </h1>
          <p className="text-xs font-reading text-[var(--text-secondary)]">
            Start transforming your PDFs into grounded AI courses
          </p>
        </div>

        {/* Card */}
        <div className="bento-card p-6 space-y-5 bg-[var(--surface)] border border-[var(--border)] rounded-xl">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="p-3 rounded-md border border-[rgba(248,81,73,0.25)] bg-[rgba(248,81,73,0.1)] text-[var(--error)] text-xs font-medium"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="mono-label text-[11px] text-[var(--text-secondary)] block">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                className="w-full px-3 py-2.5 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none transition-colors"
                placeholder="Alex Johnson"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="mono-label text-[11px] text-[var(--text-secondary)] block">
                Email address
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                required
                className="w-full px-3 py-2.5 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none transition-colors"
                placeholder="name@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="mono-label text-[11px] text-[var(--text-secondary)] block">
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className="w-full px-3 py-2.5 pr-10 rounded-md bg-[var(--surface-2)] border border-[var(--border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none transition-colors"
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)] hover:text-[var(--text-primary)] transition-colors"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              id="signup-submit"
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 text-sm font-semibold mt-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4 text-black" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center font-mono text-xs text-[var(--text-faint)]">
          Already have an account?{' '}
          <Link to="/login" className="text-[var(--accent)] hover:underline font-semibold">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
