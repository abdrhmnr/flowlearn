import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Sun, Moon, Monitor, Globe, Bell, Download, Trash2, Music2, MessageCircle, Calendar, Palette, Shield, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { useSettingsStore } from '../store/authStore'
import { integrationsAPI } from '../lib/api'

const ACCENTS = [
  { key:'violet', color:'#7c3aed' },
  { key:'blue',   color:'#2563eb' },
  { key:'emerald',color:'#059669' },
  { key:'rose',   color:'#e11d48' },
  { key:'amber',  color:'#d97706' },
  { key:'cyan',   color:'#0891b2' },
]

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const { theme, setTheme, setLanguage, accent, setAccent } = useSettingsStore()
  const [section, setSection] = useState('appearance')
  const [spotifyStatus, setSpotifyStatus] = useState(null)
  const [discordStatus, setDiscordStatus] = useState(null)

  const connectSpotify = async () => {
    const { data } = await integrationsAPI.spotifyConnect()
    window.open(data.url, '_blank')
  }
  const connectDiscord = async () => {
    const { data } = await integrationsAPI.discordConnect()
    window.open(data.url, '_blank')
  }
  const exportData = async (format) => {
    try {
      const { data } = await integrationsAPI.export(format)
      const url = URL.createObjectURL(new Blob([JSON.stringify(data)]))
      const a = document.createElement('a')
      a.href = url; a.download = `flowlearn-export.${format}`; a.click()
      toast.success('تم تصدير البيانات!')
    } catch { toast.error(t('common.error')) }
  }

  const SECTIONS = [
    { key:'appearance', icon:Palette,       label: t('settings.theme') },
    { key:'language',   icon:Globe,         label: t('settings.language') },
    { key:'integrations',icon:Music2,       label: t('settings.integrations') },
    { key:'notifications',icon:Bell,        label: t('settings.notifications') },
    { key:'privacy',    icon:Shield,        label: t('settings.privacy') },
    { key:'account',    icon:User,          label: t('settings.account') },
    { key:'export',     icon:Download,      label: t('settings.export') },
  ]

  return (
    <div className="max-w-4xl mx-auto page-enter">
      <h1 className="section-title mb-6">{t('settings.title')}</h1>
      <div className="flex gap-5">
        {/* Sidebar nav */}
        <div className="w-48 flex-shrink-0 space-y-1">
          {SECTIONS.map(s => (
            <button key={s.key} onClick={()=>setSection(s.key)}
              className={`nav-item w-full ${section===s.key?'active':''}`}>
              <s.icon size={16} className="nav-icon"/>
              <span className="text-xs">{s.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 card p-6 space-y-6">

          {/* Appearance */}
          {section==='appearance' && <>
            <div>
              <h3 className="text-sm font-semibold text-[--text] mb-3">{t('settings.theme')}</h3>
              <div className="flex gap-2">
                {[
                  { k:'dark',  icon:Moon,    l:t('settings.dark') },
                  { k:'light', icon:Sun,     l:t('settings.light') },
                  { k:'system',icon:Monitor, l:t('settings.system') },
                ].map(o=>(
                  <button key={o.k} onClick={()=>setTheme(o.k)}
                    className={`flex-1 flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${
                      theme===o.k?'border-primary-500 bg-primary-50 dark:bg-primary-950/30':'border-[--border]'}`}>
                    <o.icon size={20} className={theme===o.k?'text-primary-600 dark:text-primary-400':'text-[--text-3]'}/>
                    <span className="text-xs font-medium text-[--text-2]">{o.l}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[--text] mb-3">{t('settings.accent')}</h3>
              <div className="flex gap-2">
                {ACCENTS.map(a=>(
                  <button key={a.key} onClick={()=>setAccent(a.key)}
                    className={`w-9 h-9 rounded-xl border-2 transition-all ${accent===a.key?'scale-110 border-white dark:border-gray-900':'border-transparent'}`}
                    style={{background:a.color}}/>
                ))}
              </div>
            </div>
          </>}

          {/* Language */}
          {section==='language' && <>
            <h3 className="text-sm font-semibold text-[--text] mb-3">{t('settings.language')}</h3>
            <div className="flex gap-3">
              {[{k:'ar',l:'العربية 🇸🇦'},{k:'en',l:'English 🇺🇸'}].map(lang=>(
                <button key={lang.k} onClick={()=>setLanguage(lang.k)}
                  className={`flex-1 py-3 rounded-xl border font-medium transition-all text-sm ${
                    i18n.language===lang.k?'border-primary-500 bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-300':'border-[--border] text-[--text-2]'}`}>
                  {lang.l}
                </button>
              ))}
            </div>
            <p className="text-xs text-[--text-3]">يمكن إضافة لغات أخرى مستقبلاً بإضافة ملف ترجمة واحد</p>
          </>}

          {/* Integrations */}
          {section==='integrations' && <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl border border-[--border]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1DB954]/10 flex items-center justify-center">
                  <Music2 size={20} className="text-[#1DB954]"/>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[--text]">Spotify</p>
                  <p className="text-xs text-[--text-3]">موسيقى الدراسة</p>
                </div>
              </div>
              <button onClick={connectSpotify} className="btn-primary text-xs px-4">ربط</button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-[--border]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5865F2]/10 flex items-center justify-center">
                  <MessageCircle size={20} className="text-[#5865F2]"/>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[--text]">Discord</p>
                  <p className="text-xs text-[--text-3]">Rich Presence + غرف صوتية</p>
                </div>
              </div>
              <button onClick={connectDiscord} className="btn-secondary text-xs px-4">ربط</button>
            </div>

            {[
              { name:'Google Calendar', color:'#4285F4', icon:'📅' },
              { name:'Microsoft Calendar', color:'#0078D4', icon:'📆' },
              { name:'Apple Calendar', color:'#FF3B30', icon:'🗓️' },
            ].map(cal=>(
              <div key={cal.name} className="flex items-center justify-between p-4 rounded-xl border border-[--border]">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{cal.icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-[--text]">{cal.name}</p>
                    <p className="text-xs text-[--text-3]">مزامنة المهام والجلسات</p>
                  </div>
                </div>
                <button className="btn-secondary text-xs px-4">ربط</button>
              </div>
            ))}
          </div>}

          {/* Export */}
          {section==='export' && <div className="space-y-4">
            <h3 className="text-sm font-semibold text-[--text] mb-1">{t('settings.export')}</h3>
            <p className="text-xs text-[--text-3] mb-4">صدّر كل بياناتك في أي وقت</p>
            <div className="flex gap-3">
              <button onClick={()=>exportData('json')} className="btn-primary flex-1 gap-2">
                <Download size={15}/> JSON
              </button>
              <button onClick={()=>exportData('md')} className="btn-secondary flex-1 gap-2">
                <Download size={15}/> Markdown
              </button>
            </div>
          </div>}

          {/* Account */}
          {section==='account' && <div className="space-y-4">
            <div className="p-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20">
              <p className="text-sm font-semibold text-red-700 dark:text-red-400 mb-1">{t('settings.danger')}</p>
              <p className="text-xs text-red-500 mb-3">هذا الإجراء لا يمكن التراجع عنه</p>
              <button className="btn-danger text-xs">{t('settings.deleteAccount')}</button>
            </div>
          </div>}

          {/* Notifications */}
          {section==='notifications' && (
            <div className="space-y-3">
              {[
                { label:'تذكير Streak يومي',     desc:'عندما تكون على وشك كسر الـ streak' },
                { label:'مراجعة Flashcards',     desc:'عندما تكون لديك بطاقات للمراجعة' },
                { label:'تجاوز أصدقاء',          desc:'عندما يتجاوزك صديق في الترتيب' },
                { label:'تذكير الهدف اليومي',    desc:'في المساء إذا لم تكمل هدفك' },
              ].map((n,i)=>(
                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-[--bg-2]">
                  <div>
                    <p className="text-sm font-medium text-[--text]">{n.label}</p>
                    <p className="text-xs text-[--text-3]">{n.desc}</p>
                  </div>
                  <div className="w-10 h-6 rounded-full bg-primary-500 cursor-pointer flex items-center justify-end pe-1">
                    <div className="w-4 h-4 rounded-full bg-white"/>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Privacy */}
          {section==='privacy' && (
            <div className="space-y-3 text-sm text-[--text-2] leading-relaxed">
              <p>🔒 بياناتك تُخزَّن بشكل آمن على السيرفر.</p>
              <p>🌐 البروفايل العام يظهر فقط المعلومات التي تختار مشاركتها.</p>
              <p>🤖 تحليل AI يتم بموافقتك ولا يُشارَك مع أطراف ثالثة.</p>
              <p>📤 يمكنك تصدير أو حذف بياناتك في أي وقت.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
