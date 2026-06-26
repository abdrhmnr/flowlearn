import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/authStore'
import { authAPI } from '../../lib/api'
import { Zap } from 'lucide-react'

const ENERGY = ['low', 'medium', 'high']
const SLEEP  = ['poor', 'ok', 'great']

export default function DailyCheckin({ onDone }) {
  const { t } = useTranslation()
  const user = useAuthStore(s => s.user)
  const [goal,   setGoal]   = useState('')
  const [energy, setEnergy] = useState('')
  const [sleep,  setSleep]  = useState('')
  const [saving, setSaving] = useState(false)

  const hour = new Date().getHours()
  const greet = hour < 12
    ? t('dashboard.greeting_morning')
    : hour < 17
      ? t('dashboard.greeting_afternoon')
      : t('dashboard.greeting_evening')

  const canSave = goal.trim() && energy && sleep

  const handleSave = async () => {
    if (!canSave) return
    setSaving(true)
    try {
      await authAPI.checkin({ goal, energy, sleep })
    } catch {}
    setSaving(false)
    onDone()
  }

  return (
    <div className="modal-overlay" style={{ zIndex: 60 }}>
      <div className="modal-box text-center max-w-sm" onClick={e => e.stopPropagation()}>
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center mx-auto mb-4">
          <Zap size={24} className="text-primary-600 dark:text-primary-400" />
        </div>

        <h2 className="text-lg font-bold text-[--text] mb-1">
          {greet}، {user?.name?.split(' ')[0]}
        </h2>
        <p className="text-sm text-[--text-2] mb-6">{t('dashboard.checkin')}</p>

        {/* Q1: Goal */}
        <div className="text-start mb-4">
          <label className="input-label">{t('dashboard.checkinQ1')}</label>
          <input
            value={goal}
            onChange={e => setGoal(e.target.value)}
            className="input"
            placeholder="مثال: أكمل 3 دروس في الخطة..."
          />
        </div>

        {/* Q2: Energy */}
        <div className="text-start mb-4">
          <label className="input-label">{t('dashboard.checkinQ2')}</label>
          <div className="flex gap-2">
            {ENERGY.map(v => (
              <button
                key={v}
                onClick={() => setEnergy(v)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${
                  energy === v
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'border-[--border] text-[--text-2] hover:border-[--border-2]'
                }`}
              >
                {t(`dashboard.${v}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Q3: Sleep */}
        <div className="text-start mb-6">
          <label className="input-label">{t('dashboard.checkinQ3')}</label>
          <div className="flex gap-2">
            {SLEEP.map(v => (
              <button
                key={v}
                onClick={() => setSleep(v)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all ${
                  sleep === v
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'border-[--border] text-[--text-2] hover:border-[--border-2]'
                }`}
              >
                {t(`dashboard.${v}`)}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={!canSave || saving}
          className="btn-primary w-full"
        >
          {saving ? t('common.loading') : t('common.done')} ✓
        </button>
      </div>
    </div>
  )
}
