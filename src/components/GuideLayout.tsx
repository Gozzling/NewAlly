import type { ReactNode } from 'react'
import { GuidePageKeyframes } from '@/components/GuidePageKeyframes'
import { guideContentStyle, guideSidebarStyle } from '@/lib/guideTokens'

export interface GuideLayoutProps {
  sidebar: ReactNode
  children: ReactNode
  /** Extra keyframes for detail-only pages (detailEnter, pillEnter, …) */
  extraKeyframes?: string
  className?: string
}

/**
 * Encyclopedia layout: chrome sidebar + scrollable content + shared entrance animations.
 */
export function GuideLayout({ sidebar, children, extraKeyframes, className = '' }: GuideLayoutProps) {
  return (
    <div
      className={`flex h-screen ${className}`.trim()}
      style={{ animation: 'pageEnter 0.4s cubic-bezier(0.25, 1, 0.5, 1)' }}
    >
      <aside
        className="flex shrink-0 flex-col"
        style={{
          ...guideSidebarStyle,
          animation: 'sidebarEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.1s both',
        }}
      >
        {sidebar}
      </aside>

      <div
        className="custom-scrollbar flex min-w-0 flex-1 flex-col overflow-y-auto"
        style={{
          ...guideContentStyle,
          animation: 'contentEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.15s both',
        }}
      >
        {children}
      </div>

      <GuidePageKeyframes />
      {extraKeyframes ? <style>{extraKeyframes}</style> : null}
    </div>
  )
}
