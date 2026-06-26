import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Plus, Trash2, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { plansAPI } from '../lib/api'

export default function PlansPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ title:'', description:'', color:'#8b5cf6' })

  const { data: plans = [] } = useQuery({ queryKey:['plans'], queryFn:()=>plansAPI.list().then(r=>r.data) })
  const createMut = useMutation({ mutationFn:()=>plansAPI.create(form), onSuccess:()=>{ qc.invalidateQueries(['plans']); setOpen(false); toast.success(t('common.success')) } })
  const deleteMut = useMutation({ mutationFn:(id)=>plansAPI.remove(id), onSuccess:()=>qc.invalidateQueries(['plans']) })

  return (
    <div className="max-w-3xl mx-auto space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[--text]">{t('nav.plans')}</h1>
        <button onClick={()=>setOpen(true)} className="btn-primary"><Plus size={16}/> {t('common.create')}</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plans.map(p=>{
          const tasks = p.groups?.flatMap(g=>g.tasks)||[]
          const done  = tasks.filter(t=>t.done).length
          const pct   = tasks.length ? Math.round((done/tasks.length)*100) : 0
          return (
            <div key={p.id} className="card-hover p-5" onClick={()=>navigate('/plans/'+p.id)}>
              <div className="flex justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{background:p.color+'22'}}>
                    <BookOpen size={18} style={{color:p.color}}/>
                  </div>
                  <div><p className="text-sm font-semibold text-[--text]">{p.title}</p><p className="text-xs text-[--text-3]">{tasks.length} مهمة</p></div>
                </div>
                <div className="flex gap-1 items-center">
                  <button onClick={e=>{e.stopPropagation();deleteMut.mutate(p.id)}} className="btn-icon btn-danger w-7 h-7"><Trash2 size={12}/></button>
                  <ChevronRight size={14} className="text-[--text-3]"/>
                </div>
              </div>
              <div className="progress"><div className="progress-fill" style={{width:pct+'%'}}/></div>
              <p className="text-xs text-[--text-3] mt-1">{pct}% مكتمل</p>
            </div>
          )
        })}
      </div>
      {plans.length===0&&<div className="empty-state"><div className="empty-icon"><BookOpen size={22}/></div><p className="empty-title text-sm">{t('common.empty')}</p></div>}
      {open&&(
        <div className="modal-overlay" onClick={()=>setOpen(false)}>
          <div className="modal-box max-w-sm" onClick={e=>e.stopPropagation()}>
            <h3 className="text-base font-bold text-[--text] mb-4">خطة تعلم جديدة</h3>
            <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} className="input mb-3" placeholder="عنوان الخطة"/>
            <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} className="input h-20 resize-none mb-3" placeholder="وصف الخطة"/>
            <div className="flex gap-2 mb-4">
              {['#8b5cf6','#10b981','#f59e0b','#ef4444','#3b82f6'].map(c=>(
                <button key={c} onClick={()=>setForm(f=>({...f,color:c}))} className={`w-8 h-8 rounded-lg border-2 transition-all ${form.color===c?'scale-125 border-white':'border-transparent'}`} style={{background:c}}/>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={()=>setOpen(false)} className="btn-secondary flex-1">{t('common.cancel')}</button>
              <button onClick={()=>createMut.mutate()} disabled={!form.title.trim()||createMut.isPending} className="btn-primary flex-1">{t('common.create')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
