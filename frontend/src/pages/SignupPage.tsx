import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Loader2, Zap, Target, ShieldCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import { signup as signupApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import Navbar from '../components/Navbar'

export default function SignupPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const { login: setAuth } = useAuthStore()

  useEffect(() => {
    document.title = 'Sign Up | Lumina AI'
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const data = await signupApi({ name, email, password })
      setAuth(data.access_token, data.user)
      navigate('/dashboard')
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError('An account with this email address already exists.')
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail)
      } else {
        setError('Account creation failed. Please check your inputs.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950 font-sans selection:bg-zinc-900 selection:text-white">
      <Navbar />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
      {/* Branded Left Panel */}
      <div className="relative flex flex-col justify-between bg-zinc-50 p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-zinc-200/80">
        
        {/* Header */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-zinc-950 text-white flex items-center justify-center font-bold text-sm shadow-sm">
            ✦
          </div>
          <span className="text-lg font-bold tracking-tight text-zinc-950">
            Lumina AI
          </span>
        </Link>

        {/* Hero Copy */}
        <div className="my-auto py-12 space-y-6 max-w-lg">
          <motion.h1 
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-950 leading-[1.12]"
          >
            Start transforming your <span className="underline decoration-zinc-300 underline-offset-4">reading list</span> today.
          </motion.h1>
          
          <p className="text-sm text-zinc-500 leading-relaxed font-normal">
            Create an account to build custom AI-powered learning modules, active recall quizzes, and 3D flashcard decks from any document.
          </p>

          <div className="pt-2 space-y-3.5 text-xs font-medium text-zinc-700">
            <div className="flex items-center gap-3">
              <div className="h-7 w-7 rounded-lg bg-zinc-200/70 text-zinc-950 flex items-center justify-center shrink-0">
                <Zap className="h-4 w-4" />
              </div>
              <span>Multi-agent course breakdown & syllabus planning</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-7 w-7 rounded-lg bg-zinc-200/70 text-zinc-950 flex items-center justify-center shrink-0">
                <Target className="h-4 w-4" />
              </div>
              <span>Active recall quizzes, 3D flashcards, & telemetry</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-7 w-7 rounded-lg bg-zinc-200/70 text-zinc-950 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <span>Document RAG assistant grounded strictly in your PDF</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-xs text-zinc-400 font-medium">
          Lumina AI 3.0 • Autonomous Learning System
        </div>
      </div>

      {/* Form Right Surface */}
      <div className="flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-white">
        <motion.div 
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-md space-y-8"
        >
          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950">
              Create an Account
            </h2>
            <p className="text-xs text-zinc-500">
              Enter your details to register your Lumina AI workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 text-xs text-red-700 bg-red-50 rounded-2xl border border-red-200 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Full Name
              </label>
              <Input
                type="text"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Email Address
              </label>
              <Input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Password
              </label>
              <Input
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              size="lg"
              className="w-full font-semibold gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="text-center text-xs text-zinc-500 pt-4 border-t border-zinc-100">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-zinc-950 hover:underline">
              Sign in
            </Link>
          </div>
        </motion.div>
      </div>
      </div>
    </div>
  )
}
