import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Trophy, Crown, Medal, Zap } from 'lucide-react'
import { xpAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'

const RANK_COLORS = ['text-yellow-500','text-slate-400','text-amber-600']

export default function LeaderboardPage() {
  const { t } = useTranslation()
  const user = useAuthStore(s => s.user)
  const [tab,  setTab]  = useState('weekly')
  const [scope,setScope]= useState('global')

  const { data: board = [] } = useQuery({
    queryKey: ['leaderboard', tab, scope],
    queryFn: () => xpAPI.leaderboard(`${scope}_${tab}`).then(r => r.data),
    refetchInterval: 60000,
  })

  const myRank = board.findIndex(u => u.id === user?.id) + 1

  return (
    <div className="max-w-2xl mx-auto space-y-5 page-enter">
      <h1 className="section-title">{t('leaderboard.title')}</h1>

      {/* Tabs */}
      <div className="flex gap-2">
        <div className="card p-1 flex gap-1 flex-1">
          {['weekly','monthly','allTime'].map(v => (
            <button key={v} onClick={()=>setTab(v)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${tab===v?'bg-primary-600 text-white':'text-[--text-2]'}`}>
              {t(`leaderboard.${v}`)}
            </button>
          ))}
        </div>
        <div className="card p-1 flex gap-1">
          {['global','friends'].map(v => (
            <button key={v} onClick={()=>setScope(v)}
              className={`py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${scope===v?'bg-primary-600 text-white':'text-[--text-2]'}`}>
              {t(`leaderboard.${v}`)}
            </button>
          ))}
        </div>
      </div>

      {/* My rank banner */}
      {myRank > 0 && (
        <div className="card p-4 border-primary-200 dark:border-primary-900/50 bg-primary-50/50 dark:bg-primary-950/20 flex items-center gap-3">
          <Trophy size={18} className="text-primary-500"/>
          <p className="text-sm text-[--text]">
            مركزك: <span className="font-bold text-primary-600 dark:text-primary-400">#{myRank}</span>
          </p>
          <p className="text-xs text-[--text-3] ms-auto">{user?.xp} XP</p>
        </div>
      )}

      {/* Top 3 podium */}
      {board.length >= 3 && (
        <div className="flex items-end justify-center gap-4 py-6">
          {[board[1], board[0], board[2]].map((u, i) => {
            const pos  = [2,1,3][i]
            const h    = [80, 100, 70][i]
            const icon = pos === 1 ? <Crown size={20} className="text-yellow-500"/> : <Medal size={18} className={RANK_COLORS[pos-1]}/>
            return (
              <div key={u?.id||i} className="flex flex-col items-center gap-2">
                <div className="text-lg">{icon}</div>
                <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-xl font-bold text-primary-600 dark:text-primary-400">
                  {u?.name?.[0] || '?'}
                </div>
                <p className="text-xs font-medium text-[--text] max-w-[70px] truncate text-center">{u?.name}</p>
                <p className="text-[10px] text-[--text-3]">{u?.xp} XP</p>
                <div className={`w-16 rounded-t-lg bg-primary-${pos===1?'500':'200'} dark:bg-primary-${pos===1?'500':'800'}`} style={{height:h}}/>
              </div>
            )
          })}
        </div>
      )}

      {/* Full list */}
      <div className="card overflow-hidden">
        {board.map((u, i) => {
          const isMe = u.id === user?.id
          return (
            <div key={u.id} className={`flex items-center gap-3 px-4 py-3 border-b border-[--border] last:border-0 ${isMe?'bg-primary-50/50 dark:bg-primary-950/20':''}`}>
              <span className={`text-sm font-bold w-6 text-center ${i<3?RANK_COLORS[i]:'text-[--text-3]'}`}>
                {i+1}
              </span>
              <div className="w-8 h-8 rounded-xl bg-[--bg-2] flex items-center justify-center text-sm font-bold text-[--text-2]">
                {u.name?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[--text] truncate">
                  {u.name} {isMe && <span className="badge badge-primary text-[10px] ms-1">{t('leaderboard.you')}</span>}
                </p>
                <p className="text-xs text-[--text-3]">@{u.username}</p>
              </div>
              <div className="flex items-center gap-1 text-primary-600 dark:text-primary-400">
                <Zap size={13}/>
                <span className="text-sm font-bold">{u.xp.toLocaleString()}</span>
              </div>
            </div>
          )
        })}

        {board.length === 0 && (
          <div className="empty-state py-12">
            <div className="empty-icon"><Trophy size={22}/></div>
            <p className="empty-title text-sm">{t('common.noData')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
