import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Zap, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register, loading } = useAuthStore()
  const navigate = useNavigate()
  const [show, setShow] = useState(false)
  const [form, setForm] = useState({ name:'', username:'', email:'', password:'' })
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) return toast.error('كلمة المرور قصيرة جداً')
    const res = await register(form)
    if (res.ok) { toast.success(t('auth.registerSuccess')); navigate('/') }
    else toast.error(res.error || t('common.error'))
  }

  return (
    <div className="min-h-screen bg-[--bg] flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
            <Zap size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold text-[--text]">FlowLearn</span>
        </div>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-[--text]">{t('auth.register')}</h2>
          <p className="text-[--text-2] mt-1 text-sm">{t('auth.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="input-label">{t('auth.name')}</label>
            <input type="text" required value={form.name} onChange={set('name')} className="input" placeholder="الاسم الكامل" />
          </div>
          <div>
            <label className="input-label">{t('auth.username')}</label>
            <input type="text" required value={form.username} onChange={set('username')} className="input" placeholder="username" dir="ltr" />
          </div>
          <div>
            <label className="input-label">{t('auth.email')}</label>
            <input type="email" required value={form.email} onChange={set('email')} className="input" placeholder="example@email.com" dir="ltr" />
          </div>
          <div>
            <label className="input-label">{t('auth.password')}</label>
            <div className="relative">
              <input type={show ? 'text' : 'password'} required value={form.password} onChange={set('password')} className="input pe-10" placeholder="••••••••" />
              <button type="button" onClick={() => setShow(v=>!v)} className="absolute inset-y-0 end-3 flex items-center text-[--text-3]">
                {show ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? t('common.loading') : t('auth.register')}
          </button>
        </form>

        <p className="text-center text-sm text-[--text-2] mt-6">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-primary-600 dark:text-primary-400 font-medium hover:underline">
            {t('auth.login')}
          </Link>
        </p>
      </div>
    </div>
  )
}
