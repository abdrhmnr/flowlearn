import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Map, Sparkles, Plus, ChevronRight, Check, Lock, Trash2, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { roadmapAPI } from '../lib/api'

const LEVELS   = ['beginner','intermediate','advanced']
const TIMEFRAMES = [{ v:'4weeks',l:'4 أسابيع'},{v:'3months',l:'3 أشهر'},{v:'6months',l:'6 أشهر'},{v:'1year',l:'سنة'}]

export default function RoadMapPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [creating, setCreating] = useState(false)
  const [skill,    setSkill]    = useState('')
  const [level,    setLevel]    = useState('beginner')
  const [time,     setTime]     = useState('3months')
  const [selected, setSelected] = useState(null)

  const { data: maps = [] } = useQuery({
    queryKey: ['roadmaps'],
    queryFn: () => roadmapAPI.list().then(r => r.data),
  })

  const genMut = useMutation({
    mutationFn: () => roadmapAPI.generate({ skill, level, timeframe: time }),
    onSuccess: (res) => {
      qc.invalidateQueries(['roadmaps'])
      toast.success('🗺️ خريطة الطريق جاهزة! +100 XP')
      setCreating(false); setSkill('')
      setSelected(res.data)
    },
    onError: () => toast.error(t('common.error')),
  })

  const delMut = useMutation({
    mutationFn: (id) => roadmapAPI.remove(id),
    onSuccess: () => { qc.invalidateQueries(['roadmaps']); setSelected(null) },
  })

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => roadmapAPI.update(id, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries(['roadmaps'])
      setSelected(s => s?.id === id ? { ...s, ..._.data } : s)
    },
  })

  const toggleStep = (mapId, phaseIdx, stepIdx) => {
    const map = maps.find(m => m.id === mapId) || selected
    if (!map) return
    const phases = JSON.parse(JSON.stringify(map.phases || []))
    const step = phases[phaseIdx]?.steps?.[stepIdx]
    if (step) step.done = !step.done
    updateMut.mutate({ id: mapId, data: { phases } })
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <h1 className="section-title">{t('roadmap.title')}</h1>
        <button onClick={() => setCreating(true)} className="btn-primary">
          <Plus size={16}/> {t('roadmap.create')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Map list */}
        <div className="space-y-3">
          {maps.length === 0 && !creating && (
            <div className="empty-state py-12">
              <div className="empty-icon"><Map size={22}/></div>
              <p className="empty-title text-sm">{t('common.empty')}</p>
              <p className="text-xs text-[--text-3] mt-1">أنشئ خريطة طريق لأي مهارة</p>
            </div>
          )}
          {maps.map(m => {
            const phases = m.phases || []
            const total = phases.flatMap(p => p.steps || []).length
            const done  = phases.flatMap(p => p.steps || []).filter(s=>s.done).length
            const pct   = total ? Math.round((done/total)*100) : 0
            return (
              <div key={m.id}
                onClick={() => setSelected(m)}
                className={`card-hover p-4 ${selected?.id===m.id ? 'border-primary-400 dark:border-primary-600' : ''}`}>
                <div className="flex items-start justify-between mb-2">
                  <p className="text-sm font-semibold text-[--text] truncate flex-1">{m.skill}</p>
                  <button onClick={e=>{e.stopPropagation();delMut.mutate(m.id)}} className="btn-icon btn-danger w-6 h-6 ms-2">
                    <Trash2 size={11}/>
                  </button>
                </div>
                <div className="flex items-center gap-2 text-xs text-[--text-3] mb-2">
                  <Clock size={11}/> {m.timeframe}
                  <span className="text-[--border-2]">·</span>
                  <span className={`badge-${pct===100?'success':'gray'} badge text-[10px]`}>
                    {pct===100 ? '✓ مكتمل' : `${pct}%`}
                  </span>
                </div>
                <div className="progress">
                  <div className="progress-fill" style={{width:`${pct}%`}}/>
                </div>
              </div>
            )
          })}
        </div>

        {/* Detail / Generator */}
        <div className="md:col-span-2">
          {creating ? (
            <div className="card p-6 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles size={18} className="text-primary-500"/>
                <h3 className="text-base font-bold text-[--text]">إنشاء خريطة بالذكاء الاصطناعي</h3>
              </div>

              <div>
                <label className="input-label">{t('roadmap.skill')}</label>
                <input value={skill} onChange={e=>setSkill(e.target.value)} className="input"
                  placeholder={t('roadmap.skillPlaceholder')}/>
              </div>

              <div>
                <label className="input-label">{t('roadmap.level')}</label>
                <div className="flex gap-2">
                  {LEVELS.map(l => (
                    <button key={l} onClick={()=>setLevel(l)}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${
                        level===l?'bg-primary-600 text-white border-primary-600':'border-[--border] text-[--text-2]'
                      }`}>
                      {t(`roadmap.${l}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="input-label">{t('roadmap.timeframe')}</label>
                <div className="flex gap-2 flex-wrap">
                  {TIMEFRAMES.map(tf => (
                    <button key={tf.v} onClick={()=>setTime(tf.v)}
                      className={`py-2 px-4 rounded-xl text-sm border transition-all ${
                        time===tf.v?'bg-primary-600 text-white border-primary-600':'border-[--border] text-[--text-2]'
                      }`}>
                      {tf.l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={()=>setCreating(false)} className="btn-secondary flex-1">{t('common.cancel')}</button>
                <button onClick={()=>genMut.mutate()} disabled={!skill.trim()||genMut.isPending} className="btn-primary flex-1">
                  {genMut.isPending ? <><Sparkles size={14} className="animate-pulse"/> {t('roadmap.generating')}</> : <><Sparkles size={14}/> {t('roadmap.create')}</>}
                </button>
              </div>
            </div>
          ) : selected ? (
            <div className="card p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[--text]">{selected.skill}</h2>
                  <p className="text-xs text-[--text-3]">{selected.level} · {selected.timeframe}</p>
                </div>
              </div>

              <div className="space-y-4">
                {(selected.phases||[]).map((phase, pi) => (
                  <div key={pi} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-xs font-bold text-primary-600 dark:text-primary-400">
                        {pi+1}
                      </div>
                      <h3 className="text-sm font-semibold text-[--text]">{phase.title}</h3>
                      <span className="text-xs text-[--text-3]">{phase.duration}</span>
                    </div>
                    <div className="ms-8 space-y-1.5">
                      {(phase.steps||[]).map((step, si) => (
                        <div key={si}
                          onClick={() => toggleStep(selected.id, pi, si)}
                          className={`flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer transition-all ${
                            step.done
                              ? 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50'
                              : 'hover:bg-[--bg-2] border border-transparent'
                          }`}>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                            step.done ? 'bg-emerald-500 border-emerald-500' : 'border-[--border-2]'
                          }`}>
                            {step.done && <Check size={11} className="text-white"/>}
                          </div>
                          <span className={`text-xs ${step.done ? 'line-through text-[--text-3]' : 'text-[--text-2]'}`}>
                            {step.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="card p-8 flex flex-col items-center justify-center text-center h-64">
              <Map size={32} className="text-[--text-3] mb-3"/>
              <p className="text-sm text-[--text-2]">اختر خريطة أو أنشئ خريطة جديدة</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
