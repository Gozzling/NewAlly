import { memo } from 'react'

type StatAccent = 'accent' | 'gold' | 'green' | 'muted'

const STAT_ACCENT_BORDER: Record<StatAccent, string> = {
  accent: 'border-l-ally-accent',
  gold: 'border-l-ally-placementFirst',
  green: 'border-l-ally-placementTop4',
  muted: 'border-l-ally-muted/50',
}

const STAT_ACCENT_GLOW: Record<StatAccent, string> = {
  accent:
    'from-ally-accent/15 via-ally-card to-ally-bg hover:border-ally-accent/40 hover:shadow-accent',
  gold:
    'from-ally-placementFirst/12 via-ally-card to-ally-bg hover:border-ally-placementFirst/45 hover:shadow-tierS',
  green:
    'from-ally-placementTop4/12 via-ally-card to-ally-bg hover:border-ally-placementTop4/45 hover:shadow-tierA',
  muted: 'from-ally-surface1 to-ally-card hover:border-ally-accent/30',
}

interface StatCardProps {
  label: string
  value: string
  valueClass?: string
  subtext?: string
  /** Stagger index for comps page entrance */
  index?: number
  elevated?: boolean
  accent?: StatAccent
}

/**
 * Optimized Stat Card.
 * Uses React.memo to prevent unnecessary re-renders when parent state updates.
 * Performance Impact: Avoids re-calculating and re-rendering static stats during active searching.
 */
export const StatCard = memo(function StatCard({
  label,
  value,
  valueClass = 'text-ally-text',
  subtext,
  index = 0,
  elevated = false,
  accent = 'muted',
}: StatCardProps) {
  const borderAccent = STAT_ACCENT_BORDER[accent]
  const glow = STAT_ACCENT_GLOW[accent]

  return (
    <div
      className={`group rounded-xl border border-ally-accent/15 border-l-4 bg-gradient-to-br p-4 ally-transition-filter ${borderAccent} ${glow} ${
        elevated
          ? 'animate-ally-stat-pop shadow-card3d hover:-translate-y-1 hover:shadow-card3dHover'
          : 'shadow-card'
      }`}
      style={elevated ? { animationDelay: `${index * 70}ms` } : undefined}
    >
      <div className="mb-1.5 font-display text-caption font-bold uppercase tracking-widest text-ally-muted transition-colors group-hover:text-ally-accent">
        {label}
      </div>
      <div className={`font-numbers text-display font-bold ${valueClass}`}>{value}</div>
      {subtext ? (
        <div className="mt-1 font-medium text-caption italic text-ally-muted">{subtext}</div>
      ) : null}
    </div>
  )
})
