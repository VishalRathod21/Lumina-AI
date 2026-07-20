import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import { Button } from '../components/ui/button'

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found | Lumina AI'
  }, [])

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center text-zinc-950 font-sans selection:bg-zinc-900 selection:text-white">
      <div className="max-w-md w-full p-8 rounded-3xl bg-zinc-50 border border-zinc-200 shadow-modal space-y-6">
        <div className="h-12 w-12 rounded-2xl bg-zinc-950 text-white flex items-center justify-center mx-auto text-xl font-bold">
          ✦
        </div>

        <div className="space-y-2">
          <span className="font-mono text-4xl font-extrabold text-zinc-950">404</span>
          <h1 className="text-2xl font-extrabold text-zinc-950">Page Not Found</h1>
          <p className="text-xs text-zinc-500 leading-relaxed font-normal">
            The requested page does not exist or has been relocated within Lumina AI.
          </p>
        </div>

        <div className="pt-2 flex flex-col gap-2.5">
          <Link to="/dashboard" className="w-full">
            <Button size="lg" className="w-full gap-2 font-semibold">
              <Home className="h-4 w-4" />
              <span>Return to Dashboard</span>
            </Button>
          </Link>
          <Link to="/" className="w-full">
            <Button variant="secondary" size="lg" className="w-full gap-2 font-semibold">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
