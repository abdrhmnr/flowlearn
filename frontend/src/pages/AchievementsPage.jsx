import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { Medal, Trophy, Star, Flame, Zap, Share2, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { xpAPI } from '../lib/api'

const BADGE_ICONS = { streak: Flame, xp: Zap, task: Star, pomodoro: Medal, plan: Trophy }

export default function AchievementsPage() {
  const { t } = useTranslation()
  const [view,  setView]  = useState('all')   // all | day | month | year | wrapped
  const [year,  setYear]  = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth())

  const { data: achievements = [] } = useQuery({
    queryKey: ['achievements'],
    queryFn: () => xpAPI.achievements().then(r => r.data),
  })

  const { data: history = [] } = useQuery({
    queryKey: ['xp-history', view, year, month],
    queryFn: () => xpAPI.history({ view, year, month }).then(r => r.data),
  })

  const { data: wrapped } = useQuery({
    queryKey: ['wrapped', year],
    queryFn: () => xpAPI.yearWrapped(year).then(r => r.data),
    enabled: view === 'wrapped',
  })

  const share = async (text) => {
    if (navigator.share) {
      await navigator.share({ title: 'FlowLearn Achievements', text })
    } else {
      navigator.clipboard.writeText(text)
      toast?.success(t('common.copied'))
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <h1 className="section-title">{t('achievements.title')}</h1>
        <button onClick={() => setView('wrapped')} className="btn-primary gap-2">
          🎊 {t('achievements.yearWrapped')}
        </button>
      </div>

      {/* View tabs */}
      <div className="card p-1.5 flex gap-1">
        {[
          { k:'all',     l: t('common.all') },
          { k:'day',     l: t('achievements.byDay') },
          { k:'month',   l: t('achievements.byMonth') },
          { k:'year',    l: t('achievements.byYear') },
          { k:'wrapped', l: '🎊 Wrapped' },
        ].map(v => (
          <button key={v.k} onClick={()=>setView(v.k)}
            className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
              view===v.k ? 'bg-primary-600 text-white' : 'text-[--text-2] hover:text-[--text]'
            }`}>
            {v.l}
          </button>
        ))}
      </div>

      {/* Year Wrapped */}
      {view === 'wrapped' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={()=>setYear(y=>y-1)} className="btn-icon btn-secondary"><ChevronRight size={16}/></button>
            <span className="text-lg font-bold text-[--text] flex-1 text-center">🎊 {year}</span>
            <button onClick={()=>setYear(y=>y+1)} className="btn-icon btn-secondary"><ChevronLeft size={16}/></button>
          </div>

          {wrapped ? (
            <div className="space-y-4">
              {/* Hero card */}
              <div className="card p-8 text-center bg-gradient-to-br from-primary-50 to-violet-50 dark:from-primary-950/30 dark:to-violet-950/30 border-primary-200 dark:border-primary-900/50">
                <p className="text-5xl font-black text-primary-600 dark:text-primary-400 mb-2">
                  {wrapped.totalHours}h
                </p>
                <p className="text-[--text-2] text-sm">دراسة في {year}</p>
                <button onClick={() => share(`📚 درست ${wrapped.totalHours} ساعة في ${year} على FlowLearn! #FlowLearn`)}
                  className="btn-primary mt-4 gap-2">
                  <Share2 size={14}/> {t('achievements.share')}
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label:'مهام مكتملة',   value: wrapped.tasksCompleted,  icon:'✅' },
                  { label:'جلسات بومودورو', value: wrapped.pomodoroSessions,icon:'🍅' },
                  { label:'أطول streak',    value: `${wrapped.maxStreak}d`, icon:'🔥' },
                  { label:'إنجازات فتحت',   value: wrapped.achievementsCount,icon:'🏆' },
                ].map((s,i) => (
                  <div key={i} className="stat-card text-center">
                    <span className="text-2xl">{s.icon}</span>
                    <p className="stat-value mt-1">{s.value}</p>
                    <p className="stat-label text-xs">{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Best month */}
              {wrapped.bestMonth && (
                <div className="card p-4 flex items-center gap-3">
                  <span className="text-2xl">🌟</span>
                  <div>
                    <p className="text-sm font-semibold text-[--text]">أفضل شهر: {wrapped.bestMonth}</p>
                    <p className="text-xs text-[--text-3]">{wrapped.bestMonthHours} ساعة دراسة</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><Calendar size={22}/></div>
              <p className="empty-title text-sm">لا توجد بيانات لهذه السنة</p>
            </div>
          )}
        </div>
      )}

      {/* Achievements Grid */}
      {view === 'all' && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {achievements.map(a => {
            const Icon = BADGE_ICONS[a.type] || Medal
            return (
              <div key={a.id} className={`card p-5 text-center ${!a.unlocked ? 'opacity-50 grayscale' : ''}`}>
                <div className={`w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center ${
                  a.unlocked
                    ? 'bg-primary-100 dark:bg-primary-900/40'
                    : 'bg-[--bg-2]'
                }`}>
                  {a.unlocked ? (
                    <Icon size={24} className="text-primary-600 dark:text-primary-400"/>
                  ) : (
                    <span className="text-2xl">🔒</span>
                  )}
                </div>
                <p className="text-sm font-semibold text-[--text] mb-1">{a.title}</p>
                <p className="text-xs text-[--text-3]">{a.description}</p>
                {a.unlocked && (
                  <p className="text-xs text-primary-600 dark:text-primary-400 mt-2 font-medium">
                    {format(new Date(a.unlockedAt), 'd MMM yyyy')}
                  </p>
                )}
                {!a.unlocked && a.progress !== undefined && (
                  <div className="progress mt-3">
                    <div className="progress-fill" style={{width:`${a.progress}%`}}/>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* History Timeline */}
      {(view === 'day' || view === 'month' || view === 'year') && (
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Medal size={22}/></div>
              <p className="empty-title text-sm">{t('common.noData')}</p>
            </div>
          ) : (
            history.map((item, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm">{item.emoji || '⭐'}</span>
                  </div>
                  {i < history.length-1 && <div className="w-0.5 h-6 bg-[--border] mt-1"/>}
                </div>
                <div className="card-hover p-3 flex-1">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium text-[--text]">{item.title}</p>
                    <span className="text-xs text-primary-500 font-bold">+{item.xp} XP</span>
                  </div>
                  <p className="text-xs text-[--text-3] mt-0.5">
                    {format(new Date(item.createdAt), view==='day'?'HH:mm':'d MMM yyyy')}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
