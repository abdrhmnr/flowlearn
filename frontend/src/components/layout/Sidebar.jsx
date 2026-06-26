import { NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  LayoutDashboard, BookOpen, FolderKanban, Timer, BookMarked,
  Brain, Heart, Youtube, Columns, BarChart3, Map, Users2,
  Trophy, Medal, UserPlus, MessageCircle, Calendar, Target,
  Sparkles, Settings, User, X, Zap, ChevronRight, LogOut
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import XPBar from '../ui/XPBar'

const NAV = [
  {
    label: 'main',
    items: [
      { key: 'dashboard',    icon: LayoutDashboard, path: '/' },
      { key: 'ai',           icon: Sparkles,        path: '/ai' },
      { key: 'goals',        icon: Target,          path: '/goals' },
      { key: 'calendar',     icon: Calendar,        path: '/calendar' },
    ]
  },
  {
    label: 'learn',
    items: [
      { key: 'plans',        icon: BookOpen,        path: '/plans' },
      { key: 'roadmap',      icon: Map,             path: '/roadmap' },
      { key: 'projects',     icon: FolderKanban,    path: '/projects' },
      { key: 'flashcards',   icon: Brain,           path: '/flashcards' },
      { key: 'youtube',      icon: Youtube,         path: '/youtube' },
    ]
  },
  {
    label: 'focus',
    items: [
      { key: 'pomodoro',     icon: Timer,           path: '/pomodoro' },
      { key: 'kanban',       icon: Columns,         path: '/kanban' },
      { key: 'habits',       icon: Heart,           path: '/habits' },
      { key: 'journal',      icon: BookMarked,      path: '/journal' },
    ]
  },
  {
    label: 'social',
    items: [
      { key: 'studyWith',    icon: Users2,          path: '/study-with-me' },
      { key: 'friends',      icon: UserPlus,        path: '/friends' },
      { key: 'messages',     icon: MessageCircle,   path: '/messages' },
      { key: 'leaderboard',  icon: Trophy,          path: '/leaderboard' },
      { key: 'achievements', icon: Medal,           path: '/achievements' },
    ]
  },
  {
    label: 'account',
    items: [
      { key: 'stats',        icon: BarChart3,       path: '/stats' },
      { key: 'profile',      icon: User,            path: '/profile' },
      { key: 'settings',     icon: Settings,        path: '/settings' },
    ]
  }
]

const GROUP_LABELS = {
  main:    { ar: 'الرئيسية',   en: 'Main' },
  learn:   { ar: 'التعلم',     en: 'Learning' },
  focus:   { ar: 'التركيز',    en: 'Focus' },
  social:  { ar: 'الاجتماعي', en: 'Social' },
  account: { ar: 'الحساب',     en: 'Account' },
}

export default function Sidebar({ open, onClose }) {
  const { t, i18n } = useTranslation()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const isRTL = i18n.dir() === 'rtl'

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className={`
      fixed md:relative z-30 inset-y-0 start-0
      flex flex-col w-[260px] bg-[--bg-card] border-e border-[--border]
      transition-transform duration-300 ease-out
      ${open ? 'translate-x-0' : (isRTL ? 'translate-x-full' : '-translate-x-full')}
      md:translate-x-0 md:flex-shrink-0
    `}>

      {/* Logo */}
      <div className="flex items-center justify-between px-4 h-[60px] border-b border-[--border]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-bold text-base text-[--text] tracking-tight">
            FlowLearn
          </span>
        </div>
        <button onClick={onClose} className="btn-icon md:hidden btn-ghost">
          <X size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 scrollbar-hide">
        {NAV.map(group => (
          <div key={group.label} className="mb-4">
            <p className="text-[10px] font-semibold text-[--text-3] uppercase tracking-widest px-3 mb-1">
              {GROUP_LABELS[group.label]?.[i18n.language] || group.label}
            </p>
            {group.items.map(item => (
              <NavLink
                key={item.key}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `nav-item mb-0.5 ${isActive ? 'active' : ''}`
                }
              >
                <item.icon className="nav-icon" strokeWidth={1.8} />
                <span className="flex-1">{t(`nav.${item.key}`)}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User Profile + XP */}
      <div className="p-3 border-t border-[--border]">
        {user && (
          <>
            <XPBar xp={user.xp || 0} level={user.level || 1} />
            <div className="flex items-center gap-3 mt-3 p-2 rounded-xl hover:bg-[--bg-2] transition-colors group cursor-pointer"
              onClick={() => navigate('/profile')}>
              <div className="w-8 h-8 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-primary-700 dark:text-primary-300">
                  {user.name?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[--text] truncate">{user.name}</p>
                <p className="text-xs text-[--text-3] truncate">@{user.username}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleLogout() }}
                className="opacity-0 group-hover:opacity-100 btn-icon btn-ghost w-7 h-7 transition-opacity"
                title={t('auth.logout')}
              >
                <LogOut size={13} />
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
