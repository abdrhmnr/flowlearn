import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { Plus, Smile, Trash2, Edit2, Sparkles, Moon, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import { journalAPI } from '../lib/api'

const MOODS = [
  { key:'amazing', emoji:'🤩', color:'text-yellow-500' },
  { key:'good',    emoji:'😊', color:'text-emerald-500' },
  { key:'okay',    emoji:'😐', color:'text-blue-500' },
  { key:'bad',     emoji:'😔', color:'text-orange-500' },
  { key:'terrible',emoji:'😢', color:'text-red-500' },
]

export default function JournalPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [open,     setOpen]     = useState(false)
  const [editing,  setEditing]  = useState(null)
  const [content,  setContent]  = useState('')
  const [mood,     setMood]     = useState('')
  const [aiLoading,setAiLoading]= useState(false)
  const [aiResult, setAiResult] = useState('')
  const [view,     setView]     = useState('list') // list | calendar

  const { data: entries = [] } = useQuery({
    queryKey: ['journal'],
    queryFn: () => journalAPI.list().then(r => r.data),
  })

  const saveMut = useMutation({
    mutationFn: (d) => editing
      ? journalAPI.update(editing.id, d)
      : journalAPI.create(d),
    onSuccess: () => {
      qc.invalidateQueries(['journal'])
      toast.success(t('common.success'))
      resetForm()
    },
  })

  const deleteMut = useMutation({
    mutationFn: (id) => journalAPI.remove(id),
    onSuccess: () => { qc.invalidateQueries(['journal']); toast.success(t('common.success')) },
  })

  const resetForm = () => {
    setOpen(false); setEditing(null); setContent(''); setMood(''); setAiResult('')
  }

  const openEdit = (e) => {
    setEditing(e); setContent(e.content); setMood(e.mood); setOpen(true)
  }

  const analyzeAI = async (entryId) => {
    setAiLoading(true)
    try {
      const { data } = await journalAPI.analyze(entryId)
      setAiResult(data.analysis)
    } catch { toast.error(t('common.error')) }
    setAiLoading(false)
  }

  const streak = entries.reduce((acc, _, i, arr) => {
    if (i === 0) return 1
    const a = new Date(arr[i-1].createdAt), b = new Date(arr[i].createdAt)
    const diff = Math.abs(a - b) / 86400000
    return diff <= 1 ? acc + 1 : acc
  }, 0)

  return (
    <div className="max-w-3xl mx-auto space-y-5 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">{t('journal.title')}</h1>
          <p className="text-xs text-[--text-3] mt-1">
            🔥 {streak} {t('journal.streak')}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setOpen(true)} className="btn-primary">
            <Plus size={16}/> {t('journal.newEntry')}
          </button>
        </div>
      </div>

      {/* Evening Review Banner */}
      {new Date().getHours() >= 19 && (
        <div
          className="card p-4 border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/20 cursor-pointer"
          onClick={() => { setContent('## مراجعة المساء\n\n**ماذا أنجزت اليوم؟**\n\n\n**ماذا تعلمت؟**\n\n\n**ما الذي سيكون أفضل غداً؟**\n\n'); setMood('good'); setOpen(true) }}
        >
          <div className="flex items-center gap-3">
            <Moon size={18} className="text-blue-500 flex-shrink-0"/>
            <div>
              <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">{t('journal.eveningReview')}</p>
              <p className="text-xs text-blue-500 dark:text-blue-400">راجع يومك واكتب ما أنجزته اليوم</p>
            </div>
          </div>
        </div>
      )}

      {/* Entries */}
      {entries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Smile size={22}/></div>
          <p className="empty-title">{t('common.empty')}</p>
          <p className="text-xs text-[--text-3] mt-1">{t('common.emptyDesc')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map(entry => {
            const moodObj = MOODS.find(m => m.key === entry.mood)
            return (
              <div key={entry.id} className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {moodObj && <span className="text-xl">{moodObj.emoji}</span>}
                    <div>
                      <p className="text-sm font-semibold text-[--text]">
                        {format(new Date(entry.createdAt), 'EEEE، d MMMM yyyy')}
                      </p>
                      {moodObj && <p className={`text-xs ${moodObj.color}`}>{t(`journal.moods.${moodObj.key}`)}</p>}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => analyzeAI(entry.id)} className="btn-icon btn-ghost" title={t('journal.aiAnalysis')}>
                      <Sparkles size={14}/>
                    </button>
                    <button onClick={() => openEdit(entry)} className="btn-icon btn-ghost">
                      <Edit2 size={14}/>
                    </button>
                    <button onClick={() => deleteMut.mutate(entry.id)} className="btn-icon btn-danger">
                      <Trash2 size={14}/>
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[--text-2] leading-relaxed line-clamp-4 whitespace-pre-wrap">
                  {entry.content}
                </p>
                {aiResult && editing?.id === entry.id && (
                  <div className="mt-3 p-3 rounded-xl bg-primary-50 dark:bg-primary-950/30 border border-primary-200 dark:border-primary-900/50">
                    <p className="text-xs font-semibold text-primary-700 dark:text-primary-300 mb-1">🤖 {t('journal.aiAnalysis')}</p>
                    <p className="text-xs text-[--text-2]">{aiResult}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* New/Edit Modal */}
      {open && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <h3 className="text-base font-bold text-[--text] mb-4">
              {editing ? t('journal.edit') : t('journal.newEntry')}
            </h3>

            {/* Mood selector */}
            <label className="input-label">{t('journal.mood')}</label>
            <div className="flex gap-2 mb-4">
              {MOODS.map(m => (
                <button key={m.key} onClick={() => setMood(m.key)}
                  className={`flex-1 py-2.5 rounded-xl text-xl transition-all ${
                    mood === m.key ? 'bg-[--bg-2] ring-2 ring-primary-500 scale-110' : 'hover:bg-[--bg-2]'
                  }`}>
                  {m.emoji}
                </button>
              ))}
            </div>

            {/* Content */}
            <label className="input-label">{t('journal.content')}</label>
            <textarea
              value={content} onChange={e=>setContent(e.target.value)}
              className="input min-h-[200px] resize-none font-mono text-xs"
              placeholder={t('journal.content')}
            />

            <div className="flex gap-2 mt-4">
              <button onClick={resetForm} className="btn-secondary flex-1">{t('common.cancel')}</button>
              <button
                onClick={() => saveMut.mutate({ content, mood })}
                disabled={!content.trim() || saveMut.isPending}
                className="btn-primary flex-1"
              >
                {saveMut.isPending ? t('common.loading') : t('journal.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
