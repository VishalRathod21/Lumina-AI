import React from 'react'
import { Link } from 'react-router-dom'

export const Signup: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 shadow-sm space-y-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 text-center">
          Create Lumina AI Account
        </h2>
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
            <input type="text" placeholder="John Doe" className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
            <input type="email" placeholder="user@example.com" className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
            <input type="password" placeholder="••••••••" className="w-full px-3 py-2 border rounded-md dark:bg-slate-800 dark:border-slate-700" />
          </div>
          <button type="submit" className="w-full py-2 bg-indigo-600 text-white rounded-md font-medium hover:bg-indigo-500 transition">
            Create Account
          </button>
        </form>
        <p className="text-sm text-center text-slate-600 dark:text-slate-400">
          Already have an account? <Link to="/login" className="text-indigo-600 hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  )
}

export default Signup
