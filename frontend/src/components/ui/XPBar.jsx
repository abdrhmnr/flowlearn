import { useTranslation } from 'react-i18next'

const XP_PER_LEVEL = 500

export default function XPBar({ xp = 0, level = 1 }) {
  const { t } = useTranslation()
  const current = xp % XP_PER_LEVEL
  const pct     = Math.round((current / XP_PER_LEVEL) * 100)

  return (
    <div className="px-1">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-[--text-2]">
          {t('common.level')} {level}
        </span>
        <span className="text-xs text-[--text-3]">
          {current}/{XP_PER_LEVEL} XP
        </span>
      </div>
      <div className="xp-bar">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
