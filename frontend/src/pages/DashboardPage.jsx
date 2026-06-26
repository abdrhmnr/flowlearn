import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Timer, Brain, BookMarked, Plus, TrendingUp,
  Flame, Zap, Star, ChevronRight, Sparkles
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { statsAPI, pomodoroAPI, aiAPI } from '../lib/api'
import FocusScore from '../components/dashboard/FocusScore'

export default function DashboardPage() {
  const { t } = useTranslation()
  const user   = useAuthStore(s => s.user)
  const navigate = useNavigate()

  const { data: stats }  = useQuery({ queryKey: ['stats'],  queryFn: () => statsAPI.overview().then(r => r.data) })
  const { data: today }  = useQuery({ queryKey: ['today'],  queryFn: () => pomodoroAPI.today().then(r => r.data) })
  const { data: coach }  = useQuery({ queryKey: ['coach'],  queryFn: () => aiAPI.coach().then(r => r.data), staleTime: 1000*60*10 })

  const hour = new Date().getHours()
  const greet = hour < 12 ? t('dashboard.greeting_morning')
    : hour < 17 ? t('dashboard.greeting_afternoon')
    : t('dashboard.greeting_evening')

  const quickActions = [
    { label: t('dashboard.startPomodoro'), icon: Timer,    path: '/pomodoro',   color: 'text-orange-500' },
    { label: t('dashboard.reviewCards'),   icon: Brain,    path: '/flashcards', color: 'text-violet-500' },
    { label: t('dashboard.openJournal'),   icon: BookMarked, path: '/journal',  color: 'text-emerald-500' },
    { label: t('dashboard.addTask'),       icon: Plus,     path: '/kanban',     color: 'text-blue-500' },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-6 page-enter">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[--text]">
            {greet}، {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-[--text-2] mt-1">
            {t('dashboard.todayGoal')}: {user?.todayGoal || '—'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {user?.streak > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
              <Flame size={16} className="text-amber-500" />
              <span className="text-sm font-bold text-amber-600 dark:text-amber-400">
                {user.streak} {t('dashboard.streak')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Top Row: Focus Score + Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="col-span-2 md:col-span-1">
          <FocusScore
            score={stats?.focusScore || 0}
            sessions={today?.sessions || 0}
            hours={stats?.hoursToday || 0}
          />
        </div>

        {[
          { label: t('dashboard.hoursStudied'), value: stats?.totalHours || 0, unit: 'h',  icon: Timer,     color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/30' },
          { label: t('dashboard.totalXP'),      value: user?.xp || 0,          unit: 'XP', icon: Zap,       color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-950/30' },
          { label: t('dashboard.tasksCompleted'),value: stats?.tasksToday || 0, unit: '',   icon: Star,      color: 'text-emerald-500',bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
        ].map((s, i) => (
          <div key={i} className="stat-card flex flex-col gap-2">
            <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}>
              <s.icon size={18} className={s.color} />
            </div>
            <div>
              <p className="stat-value">{s.value}<span className="text-sm font-normal text-[--text-3] ms-1">{s.unit}</span></p>
              <p className="stat-label">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* AI Coach Card */}
      {coach && (
        <div className="card p-5 border-primary-200 dark:border-primary-900/50 bg-primary-50/50 dark:bg-primary-950/20">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center flex-shrink-0">
              <Sparkles size={18} className="text-primary-600 dark:text-primary-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-primary-700 dark:text-primary-300 mb-1">
                {t('dashboard.aiSuggestion')}
              </p>
              <p className="text-sm text-[--text-2] leading-relaxed">
                {coach.message || 'جاري تحليل أنماط عملك...'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-[--text-2] mb-3 uppercase tracking-wide">
          {t('dashboard.quickActions')}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map((a, i) => (
            <button
              key={i}
              onClick={() => navigate(a.path)}
              className="card-hover p-4 flex flex-col gap-3 text-start"
            >
              <a.icon size={20} className={a.color} />
              <span className="text-sm font-medium text-[--text]">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Session Timeline */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-[--text]">
            {t('dashboard.sessionTimeline')}
          </h2>
          <button onClick={() => navigate('/stats')} className="btn-ghost text-xs gap-1">
            {t('common.all')} <ChevronRight size={13} />
          </button>
        </div>

        {/* Timeline visualization */}
        <div className="flex items-end gap-1.5 h-16">
          {Array.from({ length: 24 }, (_, h) => {
            const sessions = today?.timeline?.[h] || 0
            const height   = sessions ? Math.max(20, sessions * 25) : 6
            const isNow    = h === new Date().getHours()
            return (
              <div key={h} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-sm transition-all duration-500 ${
                    sessions > 0
                      ? 'bg-primary-500'
                      : isNow
                        ? 'bg-primary-200 dark:bg-primary-800'
                        : 'bg-[--bg-2]'
                  }`}
                  style={{ height: `${height}px` }}
                />
              </div>
            )
          })}
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-[--text-3]">12AM</span>
          <span className="text-[10px] text-[--text-3]">الآن</span>
          <span className="text-[10px] text-[--text-3]">12PM</span>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-[--text] mb-4">
          {t('dashboard.recentActivity')}
        </h2>
        {(stats?.recentActivity || []).length === 0 ? (
          <div className="empty-state py-8">
            <div className="empty-icon"><TrendingUp size={22} /></div>
            <p className="empty-title text-sm">{t('common.empty')}</p>
            <p className="text-xs text-[--text-3]">{t('common.emptyDesc')}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {stats.recentActivity.map((a, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-[--border] last:border-0">
                <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                <p className="text-sm text-[--text-2] flex-1">{a.description}</p>
                <span className="text-xs text-[--text-3]">{a.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
