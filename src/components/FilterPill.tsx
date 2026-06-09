import { memo } from 'react'
import { guideFilterButtonStyle } from '@/lib/guideTokens'

export interface FilterPillProps {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
  tone?: 'default' | 'compact'
  /** Skip forced uppercase (mixed-case augment tags, item tags, trait types). */
  preserveCase?: boolean
}

/**
 * Sidebar filter chip — uses guideFilterButtonStyle for parity with encyclopedia pages.
 */
export const FilterPill = memo(function FilterPill({
  selected,
  onClick,
  children,
  className = '',
  tone = 'default',
  preserveCase = false,
}: FilterPillProps) {
  const caseCls = preserveCase ? 'normal-case tracking-tight' : 'uppercase tracking-wide'
  const pad = tone === 'compact' ? 'min-h-[22px]' : ''

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`font-display focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ally-accent/30 ${caseCls} ${pad} ${className}`.trim()}
      style={guideFilterButtonStyle(selected)}
    >
      {children}
    </button>
  )
})
