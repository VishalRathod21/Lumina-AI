import React from 'react'
import { Link } from 'react-router-dom'

export const Home: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-md w-full space-y-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Lumina AI
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Welcome to Lumina AI - Autonomous document knowledge platform.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/login"
            className="px-4 py-2 bg-slate-900 text-white rounded-md text-sm font-medium hover:bg-slate-800 transition"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="px-4 py-2 border border-slate-300 rounded-md text-sm font-medium hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-900 transition"
          >
            Sign Up
          </Link>
          <Link
            to="/dashboard"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-500 transition"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Home
