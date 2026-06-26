import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Zap, Eye, EyeOff, Globe } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore, useSettingsStore } from '../store/authStore'

export default function LoginPage() {
  const { t, i18n } = useTranslation()
  const { login, loading } = useAuthStore()
  const { setLanguage } = useSettingsStore()
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow]  = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await login(form)
    if (res.ok) {
      toast.success(t('auth.loginSuccess'))
      navigate('/')
    } else {
      toast.error(res.error || t('auth.invalidCreds'))
    }
  }

  return (
    <div className="min-h-screen bg-[--bg] flex">
      {/* Left / Top: Brand panel */}
      <div className="hidden lg:flex w-[45%] bg-[--bg-card] border-e border-[--border] flex-col items-center justify-center p-12">
        <div className="max-w-sm text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary-600 flex items-center justify-center mx-auto mb-6">
            <Zap size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-[--text] mb-3">FlowLearn</h1>
          <p className="text-[--text-2] text-base leading-relaxed mb-8">
            {t('app.tagline')}
          </p>

          {/* Feature list */}
          {[
            '🎯 AI Road Map لتعلم أي مهارة',
            '🍅 بومودورو + Focus Score',
            '👥 غرف مذاكرة مشتركة',
            '🏆 منافسة وترتيب بين الأصدقاء',
            '🎵 تكامل مع Spotify و Discord',
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3 text-sm text-[--text-2] mb-3 text-start">
              <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right / Main: Login form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-2 mb-8 lg:hidden">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold text-[--text]">FlowLearn</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[--text]">{t('auth.login')}</h2>
            <p className="text-[--text-2] mt-1 text-sm">{t('auth.subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="input-label">{t('auth.email')}</label>
              <input
                type="email" required
                value={form.email} onChange={set('email')}
                className="input"
                placeholder="example@email.com"
                dir="ltr"
              />
            </div>

            <div>
              <label className="input-label">{t('auth.password')}</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'} required
                  value={form.password} onChange={set('password')}
                  className="input pe-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShow(v => !v)}
                  className="absolute inset-y-0 end-3 flex items-center text-[--text-3]"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? t('common.loading') : t('auth.login')}
            </button>
          </form>

          <p className="text-center text-sm text-[--text-2] mt-6">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">
              {t('auth.register')}
            </Link>
          </p>

          {/* Language toggle */}
          <button
            onClick={() => setLanguage(i18n.language === 'ar' ? 'en' : 'ar')}
            className="flex items-center gap-2 mx-auto mt-6 text-xs text-[--text-3] hover:text-[--text-2] transition-colors"
          >
            <Globe size={13} />
            {i18n.language === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
          </button>
        </div>
      </div>
    </div>
  )
}
