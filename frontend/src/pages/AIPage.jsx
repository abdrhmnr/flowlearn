import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Sparkles, Send, User, RotateCcw } from 'lucide-react'
import { aiAPI } from '../lib/api'
import { useAuthStore } from '../store/authStore'

const SUGGESTIONS = [
  'اقترح لي خطة دراسة لهذا الأسبوع',
  'كيف أحسن تركيزي أثناء الدراسة؟',
  'ما أفضل وقت للمراجعة باستخدام Flashcards؟',
  'اعطني نصائح لبناء عادات تعلم يومية',
]

export default function AIPage() {
  const { t } = useTranslation()
  const user = useAuthStore(s => s.user)
  const [messages, setMessages] = useState([])
  const [input,    setInput]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const endRef = useRef()

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }) }, [messages])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    const userMsg = { role:'user', content:msg }
    setMessages(m => [...m, userMsg])
    setLoading(true)
    try {
      const { data } = await aiAPI.chat({ messages:[...messages, userMsg] })
      setMessages(m => [...m, { role:'assistant', content:data.content }])
    } catch {
      setMessages(m => [...m, { role:'assistant', content:'حدث خطأ. حاول مجدداً.' }])
    }
    setLoading(false)
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-130px)] page-enter">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
            <Sparkles size={18} className="text-primary-600 dark:text-primary-400"/>
          </div>
          <div>
            <h1 className="text-base font-bold text-[--text]">{t('ai.title')}</h1>
            <p className="text-xs text-[--text-3]">{t('ai.coach')}</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button onClick={()=>setMessages([])} className="btn-ghost gap-1 text-xs">
            <RotateCcw size={13}/> محادثة جديدة
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.length === 0 ? (
          <div className="py-8">
            <div className="text-center mb-8">
              <Sparkles size={32} className="text-primary-400 mx-auto mb-3"/>
              <p className="text-sm text-[--text-2]">مرحباً {user?.name?.split(' ')[0]}! كيف يمكنني مساعدتك؟</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SUGGESTIONS.map((s,i) => (
                <button key={i} onClick={()=>send(s)}
                  className="card-hover p-4 text-start text-sm text-[--text-2] hover:text-[--text]">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role==='user'?'flex-row-reverse':''}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                m.role==='user'
                  ? 'bg-primary-100 dark:bg-primary-900/40'
                  : 'bg-[--bg-2]'
              }`}>
                {m.role==='user'
                  ? <span className="text-sm font-bold text-primary-600 dark:text-primary-400">{user?.name?.[0]}</span>
                  : <Sparkles size={15} className="text-primary-500"/>
                }
              </div>
              <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                m.role==='user'
                  ? 'bg-primary-600 text-white rounded-te-none'
                  : 'bg-[--bg-2] text-[--text] rounded-ts-none'
              }`}>
                {m.content}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-[--bg-2] flex items-center justify-center flex-shrink-0">
              <Sparkles size={15} className="text-primary-500 animate-pulse"/>
            </div>
            <div className="bg-[--bg-2] rounded-2xl rounded-ts-none px-4 py-3">
              <div className="flex gap-1.5">
                {[0,1,2].map(i=>(
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-[--text-3] animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={endRef}/>
      </div>

      {/* Input */}
      <div className="flex gap-2 pt-3 border-t border-[--border]">
        <input
          value={input}
          onChange={e=>setInput(e.target.value)}
          onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&send()}
          className="input flex-1"
          placeholder={t('ai.placeholder')}
          disabled={loading}
        />
        <button onClick={()=>send()} disabled={!input.trim()||loading} className="btn-primary px-4">
          <Send size={16}/>
        </button>
      </div>
    </div>
  )
}
