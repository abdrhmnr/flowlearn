import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart, Plus, Check, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { habitsAPI } from '../lib/api'

const EMOJIS = ['💪','📚','🏃','🧘','💧','🍎','😴','✍️','🎯','🎨']

export default function HabitsPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [open,  setOpen]  = useState(false)
  const [form,  setForm]  = useState({ title:'', icon:'💪', color:'#8b5cf6' })

  const { data: habits = [] } = useQuery({ queryKey:['habits'], queryFn:()=>habitsAPI.list().then(r=>r.data) })

  const createMut = useMutation({ mutationFn:()=>habitsAPI.create(form), onSuccess:()=>{ qc.invalidateQueries(['habits']); setOpen(false); toast.success(t('common.success')) } })
  const trackMut  = useMutation({ mutationFn:(id)=>habitsAPI.track(id),  onSuccess:(r)=>{ qc.invalidateQueries(['habits']); if(r.data?.tracked) toast.success('+15 XP 💪') } })
  const deleteMut = useMutation({ mutationFn:(id)=>habitsAPI.remove(id), onSuccess:()=>qc.invalidateQueries(['habits']) })

  const trackedToday = (h) => h.logs?.length > 0

  return (
    <div className="max-w-2xl mx-auto space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">{t('habits.title', 'العادات')}</h1>
          <p className="text-xs text-[--text-3] mt-1">{habits.filter(trackedToday).length}/{habits.length} اليوم</p>
        </div>
        <button onClick={()=>setOpen(true)} className="btn-primary"><Plus size={16}/> إضافة عادة</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {habits.map(h=>{
          const done = trackedToday(h)
          return (
            <div key={h.id} className={`card p-4 flex items-center gap-3 transition-all ${done?'border-emerald-200 dark:border-emerald-900/50':''}`}>
              <span className="text-2xl">{h.icon||'💪'}</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-[--text]">{h.title}</p>
                <p className="text-xs text-[--text-3]">{done?'✓ اليوم':'لم تُسجَّل بعد'}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={()=>trackMut.mutate(h.id)}
                  className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all ${done?'bg-emerald-500 border-emerald-500':'border-[--border-2] hover:border-emerald-400'}`}>
                  {done&&<Check size={16} className="text-white"/>}
                </button>
                <button onClick={()=>deleteMut.mutate(h.id)} className="btn-icon btn-ghost w-8 h-8"><Trash2 size={13}/></button>
              </div>
            </div>
          )
        })}
      </div>

      {habits.length===0&&(
        <div className="empty-state"><div className="empty-icon"><Heart size={22}/></div><p className="empty-title">{t('common.empty')}</p></div>
      )}

      {open&&(
        <div className="modal-overlay" onClick={()=>setOpen(false)}>
          <div className="modal-box max-w-sm" onClick={e=>e.stopPropagation()}>
            <h3 className="text-base font-bold text-[--text] mb-4">عادة جديدة</h3>
            <label className="input-label">الأيقونة</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {EMOJIS.map(e=>(
                <button key={e} onClick={()=>setForm(f=>({...f,icon:e}))}
                  className={`w-9 h-9 rounded-xl text-lg transition-all ${form.icon===e?'bg-[--bg-2] ring-2 ring-primary-500 scale-110':'hover:bg-[--bg-2]'}`}>
                  {e}
                </button>
              ))}
            </div>
            <label className="input-label">العنوان</label>
            <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} className="input mb-4" placeholder="مثال: شرب 8 أكواب ماء"/>
            <div className="flex gap-2">
              <button onClick={()=>setOpen(false)} className="btn-secondary flex-1">{t('common.cancel')}</button>
              <button onClick={()=>createMut.mutate()} disabled={!form.title.trim()} className="btn-primary flex-1">{t('common.add')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
