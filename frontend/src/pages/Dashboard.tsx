import React from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuthStore()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between border-b pb-4 border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Lumina AI Dashboard</h1>
            <p className="text-slate-600 dark:text-slate-400">Welcome back, {user?.name || 'Guest'}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400">Home</Link>
            <button
              onClick={logout}
              className="px-3 py-1.5 border border-slate-300 rounded-md text-sm font-medium hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-900"
            >
              Logout
            </button>
          </div>
        </header>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
          <p className="text-slate-700 dark:text-slate-300">
            This is a placeholder for your main application dashboard. AI course generation features will be placed here.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
