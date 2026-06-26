import { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore, useSettingsStore } from './store/authStore'
import Layout from './components/layout/Layout'

/* ── Lazy-loaded pages ─────────────────────────────── */
const LoginPage        = lazy(() => import('./pages/LoginPage'))
const RegisterPage     = lazy(() => import('./pages/RegisterPage'))
const DashboardPage    = lazy(() => import('./pages/DashboardPage'))
const PlansPage        = lazy(() => import('./pages/PlansPage'))
const PlanDetailPage   = lazy(() => import('./pages/PlanDetailPage'))
const ProjectsPage     = lazy(() => import('./pages/ProjectsPage'))
const PomodoroPage     = lazy(() => import('./pages/PomodoroPage'))
const JournalPage      = lazy(() => import('./pages/JournalPage'))
const FlashcardsPage   = lazy(() => import('./pages/FlashcardsPage'))
const HabitsPage       = lazy(() => import('./pages/HabitsPage'))
const YouTubePage      = lazy(() => import('./pages/YouTubePage'))
const KanbanPage       = lazy(() => import('./pages/KanbanPage'))
const StatsPage        = lazy(() => import('./pages/StatsPage'))
const ProfilePage      = lazy(() => import('./pages/ProfilePage'))
const RoadMapPage      = lazy(() => import('./pages/RoadMapPage'))
const StudyWithMePage  = lazy(() => import('./pages/StudyWithMePage'))
const LeaderboardPage  = lazy(() => import('./pages/LeaderboardPage'))
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'))
const FriendsPage      = lazy(() => import('./pages/FriendsPage'))
const MessagesPage     = lazy(() => import('./pages/MessagesPage'))
const CalendarPage     = lazy(() => import('./pages/CalendarPage'))
const GoalsPage        = lazy(() => import('./pages/GoalsPage'))
const AIPage           = lazy(() => import('./pages/AIPage'))
const SettingsPage     = lazy(() => import('./pages/SettingsPage'))
const PublicProfilePage= lazy(() => import('./pages/ProfilePage'))

/* ── Guards ────────────────────────────────────────── */
function RequireAuth({ children }) {
  const token = useAuthStore(s => s.token)
  if (!token) return <Navigate to="/login" replace />
  return children
}

function GuestOnly({ children }) {
  const token = useAuthStore(s => s.token)
  if (token) return <Navigate to="/" replace />
  return children
}

/* ── Loading fallback ──────────────────────────────── */
function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"/>
    </div>
  )
}

export default function App() {
  const loadUser   = useAuthStore(s => s.loadUser)
  const initTheme  = useSettingsStore(s => s.initTheme)

  useEffect(() => {
    initTheme()
    loadUser()
  }, [])

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Auth */}
          <Route path="/login"    element={<GuestOnly><LoginPage /></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />

          {/* Public profiles */}
          <Route path="/u/:username" element={<PublicProfilePage />} />

          {/* Protected app */}
          <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>
            <Route index                  element={<DashboardPage />} />
            <Route path="plans"           element={<PlansPage />} />
            <Route path="plans/:id"       element={<PlanDetailPage />} />
            <Route path="projects"        element={<ProjectsPage />} />
            <Route path="pomodoro"        element={<PomodoroPage />} />
            <Route path="journal"         element={<JournalPage />} />
            <Route path="flashcards"      element={<FlashcardsPage />} />
            <Route path="habits"          element={<HabitsPage />} />
            <Route path="youtube"         element={<YouTubePage />} />
            <Route path="kanban"          element={<KanbanPage />} />
            <Route path="stats"           element={<StatsPage />} />
            <Route path="profile"         element={<ProfilePage />} />
            <Route path="roadmap"         element={<RoadMapPage />} />
            <Route path="study-with-me"   element={<StudyWithMePage />} />
            <Route path="leaderboard"     element={<LeaderboardPage />} />
            <Route path="achievements"    element={<AchievementsPage />} />
            <Route path="friends"         element={<FriendsPage />} />
            <Route path="messages"        element={<MessagesPage />} />
            <Route path="messages/:uid"   element={<MessagesPage />} />
            <Route path="calendar"        element={<CalendarPage />} />
            <Route path="goals"           element={<GoalsPage />} />
            <Route path="ai"              element={<AIPage />} />
            <Route path="settings"        element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
