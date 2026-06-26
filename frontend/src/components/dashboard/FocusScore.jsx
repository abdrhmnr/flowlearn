import { useTranslation } from 'react-i18next'

const SIZE = 120
const STROKE = 8
const R = (SIZE - STROKE) / 2
const CIRC = 2 * Math.PI * R

export default function FocusScore({ score = 0, sessions = 0, hours = 0 }) {
  const { t } = useTranslation()
  const pct  = Math.min(score, 100)
  const dash = (pct / 100) * CIRC
  const color = pct >= 75 ? '#8b5cf6' : pct >= 50 ? '#f59e0b' : '#ef4444'

  return (
    <div className="card p-5 flex flex-col items-center gap-3">
      {/* Ring */}
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} className="-rotate-90">
          {/* Track */}
          <circle
            cx={SIZE / 2} cy={SIZE / 2} r={R}
            fill="none" stroke="var(--bg-2)" strokeWidth={STROKE}
          />
          {/* Fill */}
          <circle
            cx={SIZE / 2} cy={SIZE / 2} r={R}
            fill="none" stroke={color} strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${CIRC - dash}`}
            style={{ transition: 'stroke-dasharray 0.8s ease-out' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-[--text]">{pct}</span>
          <span className="text-[10px] text-[--text-3] font-medium">/ 100</span>
        </div>
      </div>

      <div className="text-center">
        <p className="text-sm font-semibold text-[--text]">{t('dashboard.focusScore')}</p>
        <p className="text-xs text-[--text-3] mt-0.5">
          {sessions} {t('pomodoro.session')} · {hours}h
        </p>
      </div>

      {/* Score label */}
      <div className={`badge text-xs ${
        pct >= 75 ? 'badge-primary' :
        pct >= 50 ? 'badge-warning' : 'badge-danger'
      }`}>
        {pct >= 75 ? '🔥 ممتاز' : pct >= 50 ? '⚡ جيد' : '💡 تحسن مطلوب'}
      </div>
    </div>
  )
}
