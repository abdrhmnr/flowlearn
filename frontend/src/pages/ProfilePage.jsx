import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { User, Link2, Github, Twitter, Linkedin, Youtube, Globe, Edit2, Share2, Copy, Lock, Unlock, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { authAPI, statsAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'

export default function ProfilePage() {
  const { t }   = useTranslation()
  const { username } = useParams()      // /u/:username = public, /profile = own
  const user    = useAuthStore(s => s.user)
  const updateUser = useAuthStore(s => s.updateUser)
  const qc = useQueryClient()

  const isOwn   = !username
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(null)

  const { data: profile } = useQuery({
    queryKey: ['profile', username || 'me'],
    queryFn:  () => authAPI.me().then(r => r.data),
    onSuccess: (d) => !form && setForm({ ...d }),
  })

  const saveMut = useMutation({
    mutationFn: (d) => authAPI.update(d),
    onSuccess: (res) => {
      updateUser(res.data)
      qc.invalidateQueries(['profile'])
      toast.success(t('common.success'))
      setEditing(false)
    },
  })

  const { data: stats } = useQuery({
    queryKey: ['stats-profile'],
    queryFn: () => statsAPI.overview().then(r => r.data),
    enabled: isOwn,
  })

  const p = profile || user
  if (!p) return null

  const profileUrl = `${window.location.origin}/u/${p.username}`
  const copyLink   = () => { navigator.clipboard.writeText(profileUrl); toast.success(t('common.copied')) }

  const SOCIAL_LINKS = [
    { key:'github',    icon: Github,   label:'GitHub',   ph:'github.com/username', color:'text-slate-700 dark:text-slate-300' },
    { key:'twitter',   icon: Twitter,  label:'Twitter',  ph:'twitter.com/username',color:'text-blue-400' },
    { key:'linkedin',  icon: Linkedin, label:'LinkedIn', ph:'linkedin.com/in/...', color:'text-blue-600' },
    { key:'youtube',   icon: Youtube,  label:'YouTube',  ph:'youtube.com/@...',    color:'text-red-500' },
    { key:'website',   icon: Globe,    label:'Website',  ph:'https://...',         color:'text-emerald-500' },
  ]

  if (!editing) return (
    <div className="max-w-2xl mx-auto space-y-5 page-enter">
      {/* Profile card */}
      <div className="card p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-2xl font-bold text-primary-600 dark:text-primary-400">
              {p.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-[--text]">{p.name}</h2>
              <p className="text-sm text-[--text-3]">@{p.username}</p>
              {p.bio && <p className="text-sm text-[--text-2] mt-1 max-w-xs">{p.bio}</p>}
            </div>
          </div>
          {isOwn && (
            <div className="flex gap-2">
              <button onClick={copyLink} className="btn-secondary gap-2 text-xs">
                <Copy size={13}/> {t('profile.copyLink')}
              </button>
              <button onClick={() => { setForm({...p}); setEditing(true) }} className="btn-primary gap-2 text-xs">
                <Edit2 size={13}/> {t('profile.edit')}
              </button>
            </div>
          )}
        </div>

        {/* Social links */}
        <div className="flex flex-wrap gap-2">
          {SOCIAL_LINKS.filter(s => p.links?.[s.key]).map(s => (
            <a key={s.key} href={p.links[s.key]} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[--bg-2] hover:bg-[--border] transition-colors text-xs font-medium text-[--text-2]">
              <s.icon size={13} className={s.color}/>
              {s.label}
              <ExternalLink size={10} className="text-[--text-3]"/>
            </a>
          ))}
        </div>
      </div>

      {/* Stats */}
      {isOwn && stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label:'ساعات الدراسة', value:`${stats.totalHours||0}h` },
            { label:'مهام مكتملة',   value: stats.tasksCompleted||0 },
            { label:'أطول streak',   value:`${stats.maxStreak||0}🔥` },
            { label:'مجموع XP',      value: (p.xp||0).toLocaleString() },
          ].map((s,i) => (
            <div key={i} className="stat-card text-center">
              <p className="stat-value text-xl">{s.value}</p>
              <p className="stat-label text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Public profile link */}
      {isOwn && (
        <div className="card p-4 flex items-center gap-3">
          <Globe size={16} className="text-[--text-3] flex-shrink-0"/>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[--text]">{t('profile.share')}</p>
            <p className="text-xs text-[--text-3] truncate">{profileUrl}</p>
          </div>
          <button onClick={copyLink} className="btn-secondary text-xs gap-1 flex-shrink-0">
            <Copy size={12}/> {t('common.copy')}
          </button>
        </div>
      )}
    </div>
  )

  /* Edit mode */
  return (
    <div className="max-w-xl mx-auto space-y-5 page-enter">
      <div className="flex items-center justify-between">
        <h1 className="section-title">{t('profile.edit')}</h1>
        <button onClick={() => setEditing(false)} className="btn-ghost">{t('common.cancel')}</button>
      </div>

      <div className="card p-6 space-y-4">
        <div>
          <label className="input-label">{t('auth.name')}</label>
          <input value={form?.name||''} onChange={e=>setForm(f=>({...f,name:e.target.value}))} className="input"/>
        </div>
        <div>
          <label className="input-label">{t('auth.username')}</label>
          <input value={form?.username||''} onChange={e=>setForm(f=>({...f,username:e.target.value}))} className="input" dir="ltr"/>
        </div>
        <div>
          <label className="input-label">{t('profile.bio')}</label>
          <textarea value={form?.bio||''} onChange={e=>setForm(f=>({...f,bio:e.target.value}))} className="input resize-none h-20" placeholder="نبذة عنك..."/>
        </div>

        <div>
          <label className="input-label flex items-center gap-2">
            <Link2 size={14}/> {t('profile.links')}
          </label>
          <div className="space-y-2">
            {SOCIAL_LINKS.map(s => (
              <div key={s.key} className="flex items-center gap-2">
                <s.icon size={16} className={`${s.color} flex-shrink-0`}/>
                <input
                  value={form?.links?.[s.key]||''}
                  onChange={e=>setForm(f=>({...f,links:{...f.links,[s.key]:e.target.value}}))}
                  className="input text-xs" placeholder={s.ph} dir="ltr"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="input-label flex items-center gap-2">
            {form?.profilePublic ? <Unlock size={14}/> : <Lock size={14}/>}
            {t('profile.public')}
          </label>
          <button
            onClick={() => setForm(f=>({...f, profilePublic:!f.profilePublic}))}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
              form?.profilePublic
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                : 'border-[--border] text-[--text-2]'
            }`}>
            {form?.profilePublic ? `✓ ${t('profile.public')}` : t('profile.private')}
          </button>
        </div>

        <button
          onClick={() => saveMut.mutate(form)}
          disabled={saveMut.isPending}
          className="btn-primary w-full"
        >
          {saveMut.isPending ? t('common.loading') : t('common.save')}
        </button>
      </div>
    </div>
  )
}
