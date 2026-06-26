import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Target, Plus, Check, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { goalsAPI } from '../lib/api'

export default function GoalsPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [tab,   setTab]   = useState('weekly')
  const [open,  setOpen]  = useState(false)
  const [title, setTitle] = useState('')

  const { data: goals = [] } = useQuery({ queryKey:['goals',tab], queryFn:()=>goalsAPI.list(tab).then(r=>r.data) })

  const createMut = useMutation({
    mutationFn: () => goalsAPI.create({ title, type:tab }),
    onSuccess: () => { qc.invalidateQueries(['goals']); setOpen(false); setTitle(''); toast.success(t('common.success')) },
  })
  const completeMut = useMutation({
    mutationFn: (id) => goalsAPI.complete(id),
    onSuccess: () => { qc.invalidateQueries(['goals']); toast.success('🎯 هدف مكتمل! +XP') },
  })
  const deleteMut = useMutation({
    mutationFn: (id) => goalsAPI.remove(id),
    onSuccess: () => qc.invalidateQueries(['goals']),
  })

  const done = goals.filter(g=>g.completed).length
  const pct  = goals.length ? Math.round((done/goals.length)*100) : 0

  return (
    <div className="max-w-2xl mx-auto space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <h1 className="section-title">{t('goals.title')}</h1>
        <button onClick={()=>setOpen(true)} className="btn-primary"><Plus size={16}/> {t('goals.add')}</button>
      </div>

      <div className="card p-1.5 flex gap-1">
        {['weekly','monthly'].map(v=>(
          <button key={v} onClick={()=>setTab(v)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${tab===v?'bg-primary-600 text-white':'text-[--text-2]'}`}>
            {t(`goals.${v}`)}
          </button>
        ))}
      </div>

      {goals.length > 0 && (
        <div className="card p-4">
          <div className="flex justify-between text-xs text-[--text-3] mb-2">
            <span>{done}/{goals.length} {t('goals.complete')}</span>
            <span>{pct}%</span>
          </div>
          <div className="progress h-2">
            <div className="progress-fill" style={{width:`${pct}%`}}/>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {goals.map(g=>(
          <div key={g.id} className={`card p-4 flex items-center gap-3 ${g.completed?'opacity-60':''}`}>
            <button onClick={()=>!g.completed&&completeMut.mutate(g.id)}
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                g.completed?'bg-emerald-500 border-emerald-500':'border-[--border-2] hover:border-primary-500'}`}>
              {g.completed&&<Check size={12} className="text-white"/>}
            </button>
            <span className={`flex-1 text-sm ${g.completed?'line-through text-[--text-3]':'text-[--text]'}`}>{g.title}</span>
            <button onClick={()=>deleteMut.mutate(g.id)} className="btn-icon btn-danger w-7 h-7">
              <Trash2 size={12}/>
            </button>
          </div>
        ))}
        {goals.length===0&&(
          <div className="empty-state"><div className="empty-icon"><Target size={22}/></div><p className="empty-title text-sm">{t('common.empty')}</p></div>
        )}
      </div>

      {open&&(
        <div className="modal-overlay" onClick={()=>setOpen(false)}>
          <div className="modal-box max-w-sm" onClick={e=>e.stopPropagation()}>
            <h3 className="text-base font-bold text-[--text] mb-4">{t('goals.add')}</h3>
            <input value={title} onChange={e=>setTitle(e.target.value)} className="input mb-4" placeholder="عنوان الهدف..." onKeyDown={e=>e.key==='Enter'&&title.trim()&&createMut.mutate()}/>
            <div className="flex gap-2">
              <button onClick={()=>setOpen(false)} className="btn-secondary flex-1">{t('common.cancel')}</button>
              <button onClick={()=>createMut.mutate()} disabled={!title.trim()||createMut.isPending} className="btn-primary flex-1">{t('common.add')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
