import type { CSSProperties } from 'react'

/** Shared guide-page tokens (Units, Comps, Items, etc.) */
export const GUIDE_COLORS = {
  bg: 'var(--color-ally-bg)',
  surface: 'var(--color-ally-card)',
  border: 'var(--color-ally-border)',
  accent: 'var(--color-ally-accent)',
  accentDim: 'var(--color-ally-accent)15',
  text: 'var(--color-ally-text)',
  muted: 'var(--color-ally-muted)',
  content: 'var(--color-ally-bg)',
  chrome: 'var(--color-ally-chrome)',
  elevated: 'var(--color-ally-elevated)',
  inactive: 'var(--color-ally-inactive)',
  labelMuted: 'var(--color-ally-label)',
} as const

/** God-boon sidebar filter (purple, distinct from accent cyan) */
export const GUIDE_DIVINE_COLORS = {
  text: '#c084fc',
  bg: 'rgba(192, 132, 252, 0.12)',
  border: 'rgba(192, 132, 252, 0.35)',
} as const

/** Augment tier chips (prismatic / gold / silver) */
export const GUIDE_AUGMENT_TIER_COLORS: Record<
  string,
  { text: string; bg: string; border: string; accent: string; glow: string }
> = {
  prismatic: {
    text: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.1)',
    border: 'rgba(168, 85, 247, 0.3)',
    accent: '#a855f7',
    glow: '0 0 16px rgba(168, 85, 247, 0.15)',
  },
  gold: {
    text: '#f0b429',
    bg: 'rgba(240, 180, 41, 0.1)',
    border: 'rgba(240, 180, 41, 0.3)',
    accent: '#f0b429',
    glow: 'none',
  },
  silver: {
    text: '#9aa4af',
    bg: 'rgba(154, 164, 175, 0.1)',
    border: 'rgba(154, 164, 175, 0.3)',
    accent: '#9aa4af',
    glow: 'none',
  },
}

export const GUIDE_TIER_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  S: { text: '#fbbf24', bg: 'rgba(251, 191, 36, 0.1)', border: 'rgba(251, 191, 36, 0.3)' },
  A: { text: '#4ade80', bg: 'rgba(74, 222, 128, 0.1)', border: 'rgba(74, 222, 128, 0.3)' },
  B: { text: '#60a5fa', bg: 'rgba(96, 165, 250, 0.1)', border: 'rgba(96, 165, 250, 0.3)' },
  C: { text: '#9ca3af', bg: 'rgba(156, 163, 175, 0.1)', border: 'rgba(156, 163, 175, 0.3)' },
}

export function guideDivineFilterButtonStyle(isActive: boolean): CSSProperties {
  return {
    padding: '5px 10px',
    borderRadius: '4px',
    fontSize: '11px',
    textAlign: 'left',
    border: isActive ? `1px solid ${GUIDE_DIVINE_COLORS.border}` : '1px solid transparent',
    background: isActive ? GUIDE_DIVINE_COLORS.bg : 'transparent',
    color: isActive ? GUIDE_DIVINE_COLORS.text : GUIDE_COLORS.inactive,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  }
}

export const guideSidebarStyle: CSSProperties = {
  background: 'var(--color-ally-chrome)',
  borderRight: '1px solid var(--color-ally-border)',
  padding: '16px',
  width: '200px',
  flexShrink: 0,
  zIndex: 1,
  position: 'relative',
}

export const guideContentStyle: CSSProperties = {
  background: GUIDE_COLORS.content,
  padding: '16px',
}

export const guideSectionLabelStyle: CSSProperties = {
  fontSize: '10px',
  color: GUIDE_COLORS.labelMuted,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  marginBottom: '8px',
}

export const guideSearchInputStyle: CSSProperties = {
  width: '100%',
  background: 'var(--color-ally-elevated)',
  border: '1px solid var(--color-ally-border)',
  borderRadius: '6px',
  padding: '7px 10px',
  fontSize: '12px',
  color: 'white',
  outline: 'none',
  boxSizing: 'border-box',
}

export function guideFilterButtonStyle(isActive: boolean): CSSProperties {
  return {
    padding: '3px 10px',
    borderRadius: '4px',
    fontSize: '11px',
    border: isActive ? '1px solid var(--color-ally-accent)40' : '1px solid var(--color-ally-border)',
    background: isActive ? 'var(--color-ally-accent)10' : 'transparent',
    color: isActive ? 'var(--color-ally-accent)' : 'var(--color-ally-inactive)',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  }
}

export function guideTierPillStyle(tier: string): CSSProperties {
  const colors = GUIDE_TIER_COLORS[tier] ?? GUIDE_TIER_COLORS.C
  return {
    display: 'inline-block',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '9px',
    fontWeight: 600,
    color: colors.text,
    background: colors.bg,
    border: `1px solid ${colors.border}`,
  }
}

export const guideCardBaseStyle: CSSProperties = {
  background: 'var(--color-ally-card)',
  border: '1px solid var(--color-ally-border)',
  borderRadius: '10px',
  transition: 'all 0.15s ease',
}

export function setGuideCardHover(el: HTMLElement, hovered: boolean): void {
  el.style.borderColor = hovered ? 'var(--color-ally-accent)30' : 'var(--color-ally-border)'
  el.style.transform = hovered ? 'translateY(-1px)' : 'translateY(0)'
}

/** Accent chip (intent badge, item tags) — matches guide pages */
export function guideAccentPillStyle(fontSize = '9px'): CSSProperties {
  return {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize,
    fontWeight: 600,
    color: 'var(--color-ally-accent)',
    background: 'var(--color-ally-accent)10',
    border: '1px solid var(--color-ally-accent)30',
    textTransform: 'uppercase',
  }
}

export const guideIconFrameStyle: CSSProperties = {
  borderRadius: '6px',
  overflow: 'hidden',
  background: 'var(--color-ally-chrome)',
  border: '1px solid var(--color-ally-border)',
  objectFit: 'cover',
  flexShrink: 0,
}

export const guideEmptyStateStyle: CSSProperties = {
  color: 'var(--color-ally-inactive)',
  border: '1px dashed var(--color-ally-border)',
  borderRadius: '10px',
  padding: '4rem 1rem',
  textAlign: 'center',
  fontSize: '0.875rem',
}

export const guideElevatedPanelStyle: CSSProperties = {
  background: 'var(--color-ally-elevated)',
  border: '1px solid var(--color-ally-border)',
  borderRadius: '8px',
}

/** Detail-page extra keyframes (import as extraKeyframes on GuideLayout) */
export const GUIDE_DETAIL_KEYFRAMES = `
  @keyframes detailEnter {
    from { opacity: 0; transform: translateX(20px); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes statCardEnter {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes pillEnter {
    from { opacity: 0; transform: scale(0.9); }
    to { opacity: 1; transform: scale(1); }
  }
  @keyframes thresholdCardEnter {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
`

export const GUIDE_PAGE_KEYFRAMES = `
  @keyframes pageEnter {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  @keyframes sidebarEnter {
    from { opacity: 0; transform: translateX(-20px); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes contentEnter {
    from { opacity: 0; transform: translateX(20px); }
    to { opacity: 1; transform: translateX(0); }
  }
  @keyframes cardEnter {
    from { opacity: 0; transform: translateY(12px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
`
