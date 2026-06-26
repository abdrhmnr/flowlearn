import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { BarChart3, Timer, Star, Flame, Zap, Brain, Heart } from 'lucide-react'
import { statsAPI } from '../lib/api'

export default function StatsPage() {
  const { t } = useTranslation()
  const { data: stats }  = useQuery({ queryKey:['stats'],  queryFn:()=>statsAPI.overview().then(r=>r.data) })
  const { data: weekly } = useQuery({ queryKey:['weekly'], queryFn:()=>statsAPI.weekly().then(r=>r.data) })

  const maxH = Math.max(...(weekly||[]).map(d=>d.hours), 1)

  const DAYS_AR = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت']

  return (
    <div className="max-w-4xl mx-auto space-y-5 page-enter">
      <h1 className="section-title">{t('stats.title', 'الإحصائيات')}</h1>

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon:Timer,  label:t('dashboard.hoursStudied'),   value:`${stats?.totalHours||0}h`,     color:'text-orange-500', bg:'bg-orange-50 dark:bg-orange-950/20' },
          { icon:Star,   label:t('dashboard.tasksCompleted'), value:stats?.tasksWeek||0,             color:'text-emerald-500',bg:'bg-emerald-50 dark:bg-emerald-950/20' },
          { icon:Flame,  label:t('dashboard.streak'),         value:`${stats?.streak||0}🔥`,         color:'text-amber-500',  bg:'bg-amber-50 dark:bg-amber-950/20' },
          { icon:Zap,    label:t('dashboard.totalXP'),        value:(stats?.xp||0).toLocaleString(), color:'text-violet-500', bg:'bg-violet-50 dark:bg-violet-950/20' },
        ].map((s,i)=>(
          <div key={i} className="stat-card flex flex-col gap-2">
            <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}>
              <s.icon size={18} className={s.color}/>
            </div>
            <p className="stat-value">{s.value}</p>
            <p className="stat-label">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Weekly chart */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-[--text] mb-5">ساعات الدراسة — آخر 7 أيام</h2>
        <div className="flex items-end gap-3 h-36">
          {(weekly||[]).map((d,i)=>{
            const pct = (d.hours/maxH)*100
            const date = new Date(d.date)
            const isToday = new Date().toDateString()===date.toDateString()
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                <span className="text-xs text-[--text-3]">{d.hours>0?`${d.hours}h`:''}</span>
                <div className="w-full flex flex-col justify-end" style={{height:'100px'}}>
                  <div className={`w-full rounded-t-lg transition-all duration-700 ${isToday?'bg-primary-500':'bg-primary-200 dark:bg-primary-800'}`}
                    style={{height:`${Math.max(pct,4)}%`}}/>
                </div>
                <span className="text-[10px] text-[--text-3]">{DAYS_AR[date.getDay()].slice(0,3)}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Focus Score + Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-[--text] mb-4">{t('dashboard.focusScore')}</h2>
          <div className="flex items-center gap-4">
            <div className="text-5xl font-black text-primary-600 dark:text-primary-400">{stats?.focusScore||0}</div>
            <div>
              <div className="progress w-32 mb-2">
                <div className="progress-fill" style={{width:`${stats?.focusScore||0}%`}}/>
              </div>
              <p className="text-xs text-[--text-3]">من أصل 100 نقطة</p>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-[--text] mb-4">الإنجازات الكلية</h2>
          <div className="space-y-2">
            {[
              { label:'إجمالي جلسات بومودورو', value:`${stats?.sessions||0} جلسة` },
              { label:'أطول streak',            value:`${stats?.maxStreak||0} يوم` },
              { label:'يوميات مكتوبة',          value:`${stats?.journalCount||0} يومية` },
              { label:'المستوى الحالي',          value:`Level ${stats?.level||1}` },
            ].map((r,i)=>(
              <div key={i} className="flex justify-between text-sm">
                <span className="text-[--text-2]">{r.label}</span>
                <span className="font-semibold text-[--text]">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
