import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Menu, Search, Bell, Sun, Moon, Globe, Flame } from 'lucide-react'
import { useAuthStore, useSettingsStore } from '../../store/authStore'

export default function Header({ onMenuClick, onCmdClick }) {
  const { t, i18n } = useTranslation()
  const user    = useAuthStore(s => s.user)
  const { theme, setTheme, setLanguage } = useSettingsStore()
  const [notifOpen, setNotifOpen] = useState(false)

  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark')
  const toggleLang  = () => setLanguage(i18n.language === 'ar' ? 'en' : 'ar')

  return (
    <header className="h-[60px] border-b border-[--border] bg-[--bg-card] flex items-center gap-3 px-4 flex-shrink-0">

      {/* Menu button (mobile) */}
      <button onClick={onMenuClick} className="btn-icon btn-ghost md:hidden">
        <Menu size={18} />
      </button>

      {/* Search bar — Cmd+K trigger */}
      <button
        onClick={onCmdClick}
        className="flex-1 max-w-sm flex items-center gap-2.5 px-3 py-2 rounded-xl
                   bg-[--bg-2] border border-[--border] text-[--text-3] text-sm
                   hover:border-[--border-2] transition-colors cursor-text"
      >
        <Search size={14} />
        <span className="flex-1 text-start">{t('common.search')}...</span>
        <kbd className="hidden sm:flex items-center gap-1 text-[10px] text-[--text-3]
                        bg-[--bg-card] border border-[--border] rounded px-1.5 py-0.5">
          ⌘K
        </kbd>
      </button>

      <div className="flex-1" />

      {/* Streak badge */}
      {user?.streak > 0 && (
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl
                        bg-amber-50 dark:bg-amber-950/30 border border-amber-200
                        dark:border-amber-900">
          <Flame size={14} className="text-amber-500" />
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
            {user.streak}
          </span>
        </div>
      )}

      {/* XP Badge */}
      {user && (
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl
                        bg-primary-50 dark:bg-primary-950/40 border border-primary-200
                        dark:border-primary-900">
          <span className="text-xs font-bold text-primary-600 dark:text-primary-300">
            Lv.{user.level || 1}
          </span>
        </div>
      )}

      {/* Language toggle */}
      <button onClick={toggleLang} className="btn-icon btn-ghost" title="Switch Language">
        <Globe size={17} />
      </button>

      {/* Theme toggle */}
      <button onClick={toggleTheme} className="btn-icon btn-ghost">
        {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
      </button>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setNotifOpen(v => !v)}
          className="btn-icon btn-ghost relative"
        >
          <Bell size={17} />
          <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-primary-500" />
        </button>

        {notifOpen && (
          <div className="absolute end-0 top-12 w-72 card shadow-card-hover z-50 p-2 animate-slide-up">
            <p className="text-xs font-semibold text-[--text-3] px-2 py-1 mb-1">الإشعارات</p>
            {[
              { msg: 'Streak 7 أيام! 🔥 استمر', time: 'الآن' },
              { msg: 'لديك 5 بطاقات للمراجعة اليوم', time: 'منذ ساعة' },
              { msg: 'صديقك أحمد تجاوزك في الترتيب', time: 'منذ 2 ساعة' },
            ].map((n, i) => (
              <div key={i} className="flex gap-2 p-2 rounded-lg hover:bg-[--bg-2] cursor-pointer">
                <div className="w-2 h-2 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-[--text]">{n.msg}</p>
                  <p className="text-[10px] text-[--text-3] mt-0.5">{n.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}
