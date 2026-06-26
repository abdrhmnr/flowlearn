import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Search, LayoutDashboard, BookOpen, Timer, Brain, Heart,
  Map, Users2, Trophy, Medal, BarChart3, User, Settings,
  Calendar, Target, Sparkles, BookMarked, Youtube, Columns,
  FolderKanban, UserPlus, MessageCircle, X
} from 'lucide-react'

const COMMANDS = [
  { id: 'dashboard',    label: 'لوحة التحكم / Dashboard',     icon: LayoutDashboard, path: '/' },
  { id: 'ai',           label: 'مساعد AI / AI Assistant',     icon: Sparkles,        path: '/ai' },
  { id: 'plans',        label: 'خطط التعلم / Learning Plans', icon: BookOpen,        path: '/plans' },
  { id: 'roadmap',      label: 'خريطة الطريق / Road Map',     icon: Map,             path: '/roadmap' },
  { id: 'pomodoro',     label: 'بومودورو / Pomodoro',         icon: Timer,           path: '/pomodoro' },
  { id: 'flashcards',   label: 'بطاقات المراجعة / Flashcards',icon: Brain,           path: '/flashcards' },
  { id: 'habits',       label: 'العادات / Habits',            icon: Heart,           path: '/habits' },
  { id: 'journal',      label: 'اليوميات / Journal',          icon: BookMarked,      path: '/journal' },
  { id: 'kanban',       label: 'كانبان / Kanban',             icon: Columns,         path: '/kanban' },
  { id: 'projects',     label: 'المشاريع / Projects',         icon: FolderKanban,    path: '/projects' },
  { id: 'youtube',      label: 'متابعة يوتيوب / YouTube',     icon: Youtube,         path: '/youtube' },
  { id: 'studyWith',    label: 'ادرس معي / Study With Me',    icon: Users2,          path: '/study-with-me' },
  { id: 'friends',      label: 'الأصدقاء / Friends',          icon: UserPlus,        path: '/friends' },
  { id: 'messages',     label: 'المحادثات / Messages',        icon: MessageCircle,   path: '/messages' },
  { id: 'leaderboard',  label: 'المتصدرون / Leaderboard',     icon: Trophy,          path: '/leaderboard' },
  { id: 'achievements', label: 'الإنجازات / Achievements',    icon: Medal,           path: '/achievements' },
  { id: 'goals',        label: 'الأهداف / Goals',             icon: Target,          path: '/goals' },
  { id: 'calendar',     label: 'التقويم / Calendar',          icon: Calendar,        path: '/calendar' },
  { id: 'stats',        label: 'الإحصائيات / Statistics',     icon: BarChart3,       path: '/stats' },
  { id: 'profile',      label: 'الملف الشخصي / Profile',      icon: User,            path: '/profile' },
  { id: 'settings',     label: 'الإعدادات / Settings',        icon: Settings,        path: '/settings' },
]

export default function CommandPalette({ onClose }) {
  const [query,    setQuery]    = useState('')
  const [selected, setSelected] = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef()

  useEffect(() => { inputRef.current?.focus() }, [])

  const filtered = query
    ? COMMANDS.filter(c => c.label.toLowerCase().includes(query.toLowerCase()))
    : COMMANDS

  const go = (path) => {
    navigate(path)
    onClose()
  }

  const onKey = (e) => {
    if (e.key === 'ArrowDown') setSelected(s => Math.min(s + 1, filtered.length - 1))
    if (e.key === 'ArrowUp')   setSelected(s => Math.max(s - 1, 0))
    if (e.key === 'Enter' && filtered[selected]) go(filtered[selected].path)
  }

  useEffect(() => { setSelected(0) }, [query])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="w-full max-w-lg card animate-scale-in overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[--border]">
          <Search size={16} className="text-[--text-3] flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={onKey}
            placeholder="ابحث عن أي شيء... / Search anything..."
            className="flex-1 bg-transparent text-sm text-[--text] placeholder-[--text-3] outline-none"
          />
          <button onClick={onClose} className="btn-icon btn-ghost w-7 h-7">
            <X size={14} />
          </button>
        </div>

        {/* Results */}
        <div className="py-2 max-h-80 overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-[--text-3] py-8">لا نتائج / No results</p>
          ) : (
            filtered.map((cmd, i) => (
              <button
                key={cmd.id}
                onClick={() => go(cmd.path)}
                className={`cmd-item w-full ${i === selected ? 'selected' : ''}`}
              >
                <cmd.icon size={16} className="text-[--text-3] flex-shrink-0" />
                <span>{cmd.label}</span>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-[--border] flex items-center gap-3">
          <span className="text-[10px] text-[--text-3]">↑↓ للتنقل</span>
          <span className="text-[10px] text-[--text-3]">↵ للفتح</span>
          <span className="text-[10px] text-[--text-3]">Esc للإغلاق</span>
        </div>
      </div>
    </div>
  )
}
