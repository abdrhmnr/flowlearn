import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header  from './Header'
import CommandPalette from './CommandPalette'
import SpotifyMiniPlayer from '../music/SpotifyMiniPlayer'
import DailyCheckin from '../dashboard/DailyCheckin'
import { useAuthStore } from '../../store/authStore'

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [cmdOpen,     setCmdOpen]     = useState(false)
  const [checkinDone, setCheckinDone] = useState(false)
  const location = useLocation()
  const user = useAuthStore(s => s.user)

  /* Mobile: close sidebar on route change */
  useEffect(() => {
    if (window.innerWidth < 768) setSidebarOpen(false)
  }, [location.pathname])

  /* Keyboard shortcut: Cmd/Ctrl + K */
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen(v => !v)
      }
      if (e.key === 'Escape') setCmdOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  /* Check if user did daily check-in */
  useEffect(() => {
    const today = new Date().toDateString()
    const last  = localStorage.getItem('fl_checkin_date')
    setCheckinDone(last === today)
  }, [])

  const handleCheckinDone = () => {
    localStorage.setItem('fl_checkin_date', new Date().toDateString())
    setCheckinDone(true)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[--bg]">
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header
          onMenuClick={() => setSidebarOpen(v => !v)}
          onCmdClick={() => setCmdOpen(true)}
        />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 page-enter">
          <Outlet />
        </main>

        {/* Spotify Mini Player */}
        <SpotifyMiniPlayer />
      </div>

      {/* Command Palette */}
      {cmdOpen && <CommandPalette onClose={() => setCmdOpen(false)} />}

      {/* Daily Check-in Modal */}
      {!checkinDone && user && (
        <DailyCheckin onDone={handleCheckinDone} />
      )}
    </div>
  )
}
