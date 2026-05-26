import { memo } from 'react'
import { guideCardBaseStyle } from '@/lib/guideTokens'


interface GuideCardProps {
  children: React.ReactNode
  className?: string
  /** Stagger index for entry animation */
  index?: number
  /** Highlight pinned items with a subtle accent border */
  isPinned?: boolean
  onClick?: () => void
  /** Additional props passed to the underlying article element */
  [key: string]: any
}

/**
 * Core card wrapper used across the UI.
 * Applies the shared guideCardBaseStyle, entry animation, and hover handling.
 * Consistent styling eliminates duplicated inline styles throughout the codebase.
 */
export const GuideCard = memo(function GuideCard({
  children,
  className = '',
  index = 0,
  isPinned = false,
  ...rest
}: GuideCardProps) {


  return (
<article
        className={`relative overflow-hidden border border-ally-border rounded-card transition-all ${isPinned ? 'border-ally-accent' : ''} ${className}`}

        style={
          isPinned
            ? { ...guideCardBaseStyle, borderColor: 'var(--color-ally-accent)' }
            : { ...guideCardBaseStyle, animation: `cardEnter 0.4s cubic-bezier(0.25, 1, 0.5, 1) ${index * 40}ms both` }
        }
        {...rest}
      >
      {children}
    </article>
  )
})
