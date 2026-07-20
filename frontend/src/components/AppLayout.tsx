import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './Navbar'
import UploadDialog from './UploadDialog'

export default function AppLayout() {
  const [uploadOpen, setUploadOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  // Check if current page is full-bleed workspace (e.g. course viewer)
  const isCourseViewer = location.pathname.startsWith('/courses/')

  const handleCourseGenerated = (courseId: string) => {
    setUploadOpen(false)
    navigate(`/courses/${courseId}`)
  }

  return (
    <div className="min-h-screen bg-white text-zinc-950 font-sans flex flex-col selection:bg-zinc-900 selection:text-white">
      {/* 1. Global Top Navigation Bar - Never changes across authenticated pages */}
      <Navbar onUploadClick={() => setUploadOpen(true)} />

      {/* 2. Dynamic Content Area */}
      {isCourseViewer ? (
        // Full height workspace layout for interactive reader/viewer
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <Outlet context={{ onUploadClick: () => setUploadOpen(true) }} />
        </div>
      ) : (
        // Standardized Grid Layout Container across all app pages
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
          <Outlet context={{ onUploadClick: () => setUploadOpen(true) }} />
        </main>
      )}

      {/* Global AI Course Synthesizer Dialog */}
      <UploadDialog
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        onCourseGenerated={handleCourseGenerated}
      />
    </div>
  )
}
