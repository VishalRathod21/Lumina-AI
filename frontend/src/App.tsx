import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useAuthStore } from './store/authStore'

// Layouts
import AppLayout from './layouts/AppLayout'

// Components
import ErrorBoundary from './components/ErrorBoundary'

// Pages
import LandingPage       from './pages/LandingPage'
import LoginPage         from './pages/LoginPage'
import SignupPage        from './pages/SignupPage'
import DashboardPage     from './pages/DashboardPage'
import LibraryPage       from './pages/LibraryPage'
import WorkspacePage     from './pages/WorkspacePage'
import CourseReaderPage  from './pages/CourseReaderPage'
import TutorPage         from './pages/TutorPage'
import MindmapPage       from './pages/MindmapPage'
import AnalyticsPage     from './pages/AnalyticsPage'
import MemoryPage        from './pages/MemoryPage'
import SettingsPage      from './pages/SettingsPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  useEffect(() => {
    let rafId: number | null = null

    const handleMouseMove = (e: MouseEvent) => {
      if (rafId !== null) return
      rafId = requestAnimationFrame(() => {
        const x = `${(e.clientX / window.innerWidth) * 100}%`
        const y = `${(e.clientY / window.innerHeight) * 100}%`
        document.documentElement.style.setProperty('--mx', x)
        document.documentElement.style.setProperty('--my', y)
        rafId = null
      })
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="spotlight-bg" />
        <AnimatePresence mode="wait">
          <Routes>
            {/* Public */}
            <Route path="/"        element={<LandingPage />} />
            <Route path="/login"   element={<LoginPage />} />
            <Route path="/signup"  element={<SignupPage />} />

            {/* Protected — with app shell */}
            <Route element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }>
              <Route path="/dashboard font-sans" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard"         element={<DashboardPage />} />
              <Route path="/library"           element={<LibraryPage />} />
              <Route path="/workspace"         element={<WorkspacePage />} />
              <Route path="/courses/:courseId" element={<CourseReaderPage />} />
              <Route path="/courses/:courseId/mindmap" element={<MindmapPage />} />
              <Route path="/tutor/:courseId"   element={<TutorPage />} />
              <Route path="/analytics"         element={<AnalyticsPage />} />
              <Route path="/memory"            element={<MemoryPage />} />
              <Route path="/settings"          element={<SettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
