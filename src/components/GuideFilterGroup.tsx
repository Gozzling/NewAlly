import type { ReactNode } from 'react'
import { guideSectionLabelStyle } from '@/lib/guideTokens'

export function GuideFilterGroup({
  label,
  children,
  first = false,
}: {
  label: string
  children: ReactNode
  /** First group in sidebar (no extra top margin) */
  first?: boolean
}) {
  return (
    <div>
      <div style={{ ...guideSectionLabelStyle, marginTop: first ? 0 : '16px' }}>{label}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}
