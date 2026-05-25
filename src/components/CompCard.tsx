import { useState, memo } from 'react'
import { ChevronDown, ChevronUp, Swords, Pin, PinOff, FilePlus, Monitor } from 'lucide-react'
import type { MetaComp } from '@/types/tft'
import type { EnrichedMetaComp } from '@/lib/metaCompDisplay'
import {
  guideCardBaseStyle,
  guideSectionLabelStyle,
  guideTierPillStyle,
  GUIDE_TIER_COLORS,
  setGuideCardHover,
} from '@/lib/guideTokens'
import { UnitPortrait } from '@/components/UnitPortrait'
import { itemIconUrl } from '@/utils/itemDisplay'

interface CompCardProps {
  isPinned?: boolean
  onPinToggle?: (compName: string) => void
  onImport?: (comp: MetaComp) => void
  onOverlayToggle?: (comp: MetaComp) => void
  comp: EnrichedMetaComp
  index?: number
}

export const CompCard = memo(function CompCard({
  comp,
  isPinned,
  onPinToggle,
  onImport,
  onOverlayToggle,
  index = 0,
}: CompCardProps) {
  const [expanded, setExpanded] = useState(false)
  const tier = comp.tier ?? 'C'
  const tierColors = GUIDE_TIER_COLORS[tier] ?? GUIDE_TIER_COLORS.C

  return (
    <article
      className="relative overflow-hidden"
      style={{
        ...guideCardBaseStyle,
        animation: `cardEnter 0.4s cubic-bezier(0.25, 1, 0.5, 1) ${index * 40}ms both`,
        ...(isPinned
          ? {
              borderColor: 'var(--color-ally-accent)40',
              boxShadow: '0 0 0 1px var(--color-ally-accent)20',
            }
          : {}),
      }}
      onMouseEnter={(e) => setGuideCardHover(e.currentTarget, true)}
      onMouseLeave={(e) => setGuideCardHover(e.currentTarget, false)}
    >
      <div className="flex items-center gap-3 p-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span style={guideTierPillStyle(tier)}>{tier}</span>
          <div className="min-w-0 flex-1">
            <h3 style={{ fontSize: '11px', fontWeight: 600, color: 'white', marginBottom: '4px' }}>
              {comp.compName}
            </h3>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {comp.requiredUnits.slice(0, 8).map((unit) => (
                <div
                  key={unit}
                  style={{
                    borderRadius: '6px',
                    overflow: 'hidden',
                    background: '#111827',
                    border: '1px solid var(--color-ally-border)',
                  }}
                >
                  <UnitPortrait name={unit} size={28} radius={6} />
                </div>
              ))}
              {comp.requiredUnits.length > 8 ? (
                <span
                  className="flex size-7 items-center justify-center text-[10px]"
                  style={{ color: 'var(--color-ally-inactive)', border: '1px solid var(--color-ally-border)', borderRadius: '6px' }}
                >
                  +{comp.requiredUnits.length - 8}
                </span>
              ) : null}
            </div>
          </div>

          <div className="hidden shrink-0 gap-3 sm:flex">
            {(
              [
                { label: 'Win', value: `${comp.winRate}%`, highlight: true },
                { label: 'Top 4', value: `${comp.top4Rate}%`, highlight: false },
                { label: 'Avg', value: comp.avgPlace.toFixed(1), highlight: false },
              ] as const
            ).map((stat) => (
              <div key={stat.label} className="min-w-[3rem] text-center">
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: stat.highlight ? tierColors.text : 'white',
                  }}
                >
                  {stat.value}
                </div>
                <div style={{ fontSize: '9px', color: 'var(--color-ally-inactive)' }}>{stat.label}</div>
              </div>
            ))}
          </div>

          {expanded ? (
            <ChevronUp className="size-4 shrink-0" style={{ color: 'var(--color-ally-accent)' }} aria-hidden="true" />
          ) : (
            <ChevronDown className="size-4 shrink-0" style={{ color: 'var(--color-ally-inactive)' }} aria-hidden="true" />
          )}
        </button>

        <div
          className="flex shrink-0 flex-col gap-0.5 pl-2"
          style={{ borderLeft: '1px solid var(--color-ally-border)' }}
        >
          {(
            [
              {
                icon: isPinned ? PinOff : Pin,
                onClick: () => onPinToggle?.(comp.compName),
                label: isPinned ? 'Unpin' : 'Pin',
              },
              { icon: FilePlus, onClick: () => onImport?.(comp), label: 'Import' },
              { icon: Monitor, onClick: () => onOverlayToggle?.(comp), label: 'Overlay' },
            ] as const
          ).map(({ icon: Icon, onClick, label }) => (
            <button
              key={label}
              type="button"
              onClick={onClick}
              title={label}
              aria-label={label}
              style={{
                padding: '6px',
                borderRadius: '6px',
                background: 'transparent',
                border: '1px solid transparent',
                color: 'var(--color-ally-inactive)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--color-ally-accent)'
                e.currentTarget.style.borderColor = 'var(--color-ally-accent)30'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--color-ally-inactive)'
                e.currentTarget.style.borderColor = 'transparent'
              }}
            >
              <Icon className="size-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      {expanded ? (
        <div style={{ borderTop: '1px solid var(--color-ally-border)', padding: '12px 16px 16px' }}>
          <div className="mb-3 flex flex-wrap gap-3 sm:hidden">
            <span style={{ fontSize: '12px', fontWeight: 600, color: tierColors.text }}>
              {comp.winRate}% win
            </span>
            <span style={{ fontSize: '12px', color: 'var(--color-ally-inactive)' }}>{comp.top4Rate}% top 4</span>
          </div>

          <p style={{ ...guideSectionLabelStyle, marginBottom: '8px' }}>Full board</p>
          <div className="flex flex-wrap gap-2">
            {comp.requiredUnits.map((unit) => (
              <div key={unit} className="flex w-14 flex-col items-center gap-1">
                <div
                  style={{
                    borderRadius: '8px',
                    overflow: 'hidden',
                    background: '#111827',
                    border: '1px solid var(--color-ally-border)',
                  }}
                >
                  <UnitPortrait name={unit} size={44} radius={8} />
                </div>
                <span
                  className="w-full truncate text-center"
                  style={{ fontSize: '9px', color: 'var(--color-ally-inactive)' }}
                >
                  {unit}
                </span>
              </div>
            ))}
          </div>

          {comp.carries.length > 0 ? (
            <div className="mt-4">
              <p
                className="mb-2 flex items-center gap-1"
                style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase' }}
              >
                <Swords className="size-3" style={{ color: 'var(--color-ally-accent)' }} />
                Carries & BIS
              </p>
              <div className="grid gap-2 md:grid-cols-2">
                {comp.carries.map((carry) => (
                  <div
                    key={carry.name}
                    style={{
                      ...guideCardBaseStyle,
                      padding: '10px',
                    }}
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <div
                        style={{
                          borderRadius: '6px',
                          overflow: 'hidden',
                          border: '1px solid var(--color-ally-border)',
                          background: '#111827',
                        }}
                      >
                        <UnitPortrait name={carry.name} size={36} radius={6} />
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-ally-accent)' }}>
                        {carry.name}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {carry.bisItems.map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-1"
                          style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '10px',
                            fontWeight: 600,
                            color: 'var(--color-ally-accent)',
                            background: 'var(--color-ally-accent)10',
                            border: '1px solid var(--color-ally-accent)30',
                          }}
                        >
                          <img src={itemIconUrl(item)} alt="" className="size-4 rounded-sm" loading="lazy" />
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  )
})
