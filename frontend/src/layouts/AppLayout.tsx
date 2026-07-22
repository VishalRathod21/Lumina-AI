import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function AppLayout() {
  return (
    <div className="relative min-h-dvh flex flex-col bg-[var(--bg)] text-[var(--text-primary)]">
      <Navbar />
      <main className="flex-1 pt-[60px]">
        <Outlet />
      </main>
    </div>
  )
}
