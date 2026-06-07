import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { useAppStore } from '@/store/useAppStore'
import {
  fetchEnrichedPlayerMatchHistory,
  enrichCachedLegacyMatches,
  getCachedMatchHistory,
  hasCachedMatchHistory,
  isOnline,
  getUserFriendlyErrorMessage,
  getErrorActionText,
  isRetryableError,
} from '@/services/matchHistoryService'
import { fetchPlayerCard } from '@/services/riotApiClient'
import type { RiotRegion } from '@/types/riot'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
  Area,
} from 'recharts'
import { GameIcon } from '@/components/GameIcon'
import { useTFTData } from '@/hooks/useTFTData'
import { buildUnitGuideEntries, buildItemGuideEntries } from '@/lib/tftStaticMappers'
import { buildRosterUnitIconIndex, resolveRosterUnitIconUrl } from '@/utils/resolveUnitIcon'
import { buildRosterItemIconIndex, resolveMatchItem, type ResolvedMatchItem } from '@/utils/resolveItemIcon'
import type { CanonicalItemSlot, CanonicalUnitSlot, EnrichedMatch } from '@ally/shared-types'
import { isRankedTftQueue } from '@/domain/normalize/riotLpChange'
import { MatchRecordValidation } from '@/components/MatchRecordValidation'
import { SearchInputWithSuggestions } from '@/components/SearchInputWithSuggestions'
import { useTypewriterPlaceholder } from '@/hooks/useTypewriterPlaceholder'
import { EXAMPLE_SUMMONERS } from '@/data/exampleSummoners'

const REGIONS: { label: string; value: RiotRegion }[] = [
  { label: 'NA',  value: 'na1' },
  { label: 'EUW', value: 'euw1' },
  { label: 'EUNE', value: 'eun1' },
  { label: 'KR',  value: 'kr'  },
  { label: 'BR',  value: 'br1' },
  { label: 'JP',  value: 'jp1' },
]

/* ─── Design tokens (ally CSS variables) ─── */
const C = {
  bg:         'var(--color-ally-bg)',
  surface:    'var(--color-ally-card)',
  border:     'var(--color-ally-border)',
  accent:     'var(--color-ally-accent)',
  accentDim:  'color-mix(in srgb, var(--color-ally-accent) 12%, transparent)',
  win:        'var(--color-placement-top4)',
  winDim:     'color-mix(in srgb, var(--color-placement-top4) 12%, transparent)',
  loss:       'var(--color-placement-bot4)',
  lossDim:    'color-mix(in srgb, var(--color-placement-bot4) 12%, transparent)',
  text:       'var(--color-ally-text)',
  muted:      'var(--color-ally-muted)',
  faint:      'var(--color-ally-inactive)',
  chartGreen: 'var(--color-placement-top4)',
  chartRed:   'var(--color-placement-bot4)',
  chartCyan:  'var(--color-ally-accent)',
}

/* ─── Helpers ─── */
function resolveMatchPlacement(raw: number | null | undefined): number {
  if (typeof raw === 'number' && raw >= 1 && raw <= 8) return raw
  return 8
}

function resolveMatchLpChange(e: EnrichedMatch, placement: number): number | null {
  if (typeof e.match.lpChange === 'number') return e.match.lpChange
  if (isRankedTftQueue(e.match.queueId)) return null
  return null
}

function formatLpDelta(lp: number | null): string {
  if (lp === null) return '—'
  if (lp === 0) return '0'
  return lp > 0 ? `+${lp}` : `${lp}`
}

function buildMatchRowsFromEnriched(
  enriched: EnrichedMatch[],
  startLp: number,
  rank: string,
  tier: string,
): MatchRowData[] {
  const newestFirst = [...enriched]
  let runningLp: number | null = startLp

  return newestFirst.map((e) => {
    const placement = resolveMatchPlacement(e.match.placement)
    const lpChange = resolveMatchLpChange(e, placement)
    const lpAtEnd = runningLp

    if (lpChange !== null && runningLp !== null) {
      runningLp -= lpChange
    } else if (lpChange === null && isRankedTftQueue(e.match.queueId)) {
      runningLp = null
    }

    return {
      ...buildRowFromEnriched(e, lpAtEnd, placement, lpChange),
      rank,
      tier,
    }
  })
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function formatTimeAgo(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

function placementColor(p: number): string {
  return p <= 4 ? C.chartGreen : C.chartRed
}

/* ─── Row data shape ─── */
interface MatchRowData {
  matchId: string; placement: number; result: 'win' | 'loss'
  lpChange: number | null; date: string; duration: number
  rank: string; tier: string; players: number
  comp: string | null; traits: string[]; lpAtEnd: number | null
  level: number; augments: string[]; gameType: string
  units: string[]
  enriched?: EnrichedMatch
}

/* ─── Build row from enriched canonical match ─── */
function buildRowFromEnriched(
  e: EnrichedMatch,
  lpAtEnd: number | null,
  placement = resolveMatchPlacement(e.match.placement),
  lpChange: number | null = resolveMatchLpChange(e, placement),
): MatchRowData {
  const m = e.match
  return {
    matchId: m.id,
    placement,
    result: placement <= 4 ? 'win' : 'loss',
    lpChange,
    date: new Date(m.playedAt).toISOString(),
    duration: Math.round(m.gameLengthSec ?? 0),
    rank: '',
    tier: '',
    players: 8,
    comp: m.compLabel ?? null,
    traits: m.traits.map((t) => t.displayName),
    lpAtEnd,
    level: m.level ?? 0,
    augments: m.augments.map((a) => a.displayName),
    gameType: m.gameType ?? 'standard',
    units: m.units.map((u) => u.displayName),
    enriched: e,
  }
}

/* ─── Liquid LP dot with soft glow ─── */
function LiquidLPDot(props: { cx?: number; cy?: number; payload?: MatchRowData }) {
  const { cx, cy, payload } = props
  if (!cx || !cy || !payload) return null
  const fill = payload.result === 'loss' ? C.chartRed : C.chartGreen
  const glowColor = payload.result === 'loss' ? 'rgba(239,68,68,0.3)' : 'rgba(52,211,153,0.3)'
  return (
    <g>
      <circle cx={cx} cy={cy} r={8} fill={glowColor} opacity={0.5}>
        <animate attributeName="r" values="6;8;6" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.5;0.2;0.5" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx={cx} cy={cy} r={4} fill={fill} stroke={C.surface} strokeWidth={2} />
    </g>
  )
}

/* ─── Chart tooltip ─── */
function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: MatchRowData }> }) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  if (!d) return null
  const date = new Date(d.date)
  const dateLabel = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 8, padding: '8px 12px',
      boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
      fontSize: 12, fontFamily: 'Rajdhani, sans-serif',
    }}>
      <div style={{ color: C.muted, marginBottom: 3 }}>
        {dateLabel} · #{d.placement} · {d.comp ?? d.traits.slice(0, 3).join(' · ')}
      </div>
      <div style={{
        color: d.result === 'loss' ? C.loss : C.win,
        fontWeight: 800, fontSize: 15,
      }}>
        {formatLpDelta(d.lpChange)} LP
      </div>
      <div style={{ color: placementColor(d.placement), fontSize: 10, marginTop: 2 }}>
        {d.placement <= 4 ? 'Top 4' : 'Bottom 4'}
      </div>
    </div>
  )
}

/* ─── Error Display Component ─── */
function ErrorDisplay({ error, onRetry, onLoadCached, isRetrying }: {
  error: ErrorState
  onRetry: () => void
  onLoadCached: () => void
  isRetrying: boolean
}) {
  if (!error) return null

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: 16,
    }}>
      {/* Error Icon */}
      <div style={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        background: 'rgba(239,68,68,0.1)',
        border: '2px solid rgba(239,68,68,0.3)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <svg viewBox="0 0 24 24" fill="none" stroke={C.loss} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 32, height: 32 }}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      {/* Error Message */}
      <div style={{
        textAlign: 'center',
        maxWidth: 400,
      }}>
        <div style={{
          color: C.text,
          fontFamily: 'Rajdhani, sans-serif',
          fontSize: 16,
          fontWeight: 700,
          marginBottom: 8,
        }}>
          {error.isOffline && 'You appear to be offline'}
          {!error.isOffline && 'Unable to load match history'}
        </div>
        <div style={{
          color: C.muted,
          fontFamily: 'Rajdhani, sans-serif',
          fontSize: 13,
          marginBottom: 4,
        }}>
          {error.message}
        </div>
        <div style={{
          color: C.faint,
          fontFamily: 'Rajdhani, sans-serif',
          fontSize: 11,
        }}>
          {error.action}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
        {error.retryable && (
          <button
            onClick={onRetry}
            disabled={isRetrying}
            style={{
              padding: '8px 20px',
              borderRadius: 6,
              background: C.accent,
              border: 'none',
              color: '#000',
              fontSize: 13,
              fontFamily: 'Rajdhani, sans-serif',
              fontWeight: 700,
              cursor: isRetrying ? 'not-allowed' : 'pointer',
              opacity: isRetrying ? 0.6 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {isRetrying ? (
              <>
                <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid #000', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                Retrying...
              </>
            ) : (
              'Try Again'
            )}
          </button>
        )}

        {error.hasCachedData && (
          <button
            onClick={onLoadCached}
            style={{
              padding: '8px 20px',
              borderRadius: 6,
              background: 'transparent',
              border: `1px solid ${C.border}`,
              color: C.muted,
              fontSize: 13,
              fontFamily: 'Rajdhani, sans-serif',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.muted; e.currentTarget.style.color = C.text }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.color = C.muted }}
          >
            View Cached Data
          </button>
        )}
      </div>

      {/* Offline Indicator */}
      {error.isOffline && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 12px',
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: 4,
          marginTop: 8,
        }}>
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: C.loss,
            animation: 'pulse 2s infinite',
          }} />
          <span style={{
            color: C.loss,
            fontFamily: 'Rajdhani, sans-serif',
            fontSize: 11,
            fontWeight: 600,
          }}>
            Offline Mode
          </span>
        </div>
      )}
    </div>
  )
}

/* ─── Empty State Component ─── */
function EmptyState({ message }: { message: string }) {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      gap: 16,
    }}>
      <div style={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.05)',
        border: '2px solid rgba(255,255,255,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <svg viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{ width: 32, height: 32 }}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
      </div>
      <div style={{
        color: C.muted,
        fontFamily: 'Rajdhani, sans-serif',
        fontSize: 14,
        textAlign: 'center',
      }}>
        {message}
      </div>
    </div>
  )
}
function RowSkeleton() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      padding: '16px',
    }}>
      {[1,2,3,4,5].map(i => (
        <div
          key={i}
          style={{
            height: '80px',
            borderRadius: '8px',
            background: 'linear-gradient(90deg, #111827 25%, #1f2937 50%, #111827 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
          }}
        />
      ))}
    </div>
  )
}

function formatQueueLabel(queueId: number | null | undefined): string | null {
  if (queueId === 1100) return 'Ranked'
  if (queueId === 1090) return 'Normal'
  if (queueId === 1160) return 'Hyper Roll'
  if (queueId === 1220) return "Tocker's Trials"
  if (queueId == null) return null
  return `Queue ${queueId}`
}

function formatPlayedAt(isoStr: string): string {
  return new Date(isoStr).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

type MatchUnitView = Pick<CanonicalUnitSlot, 'displayName' | 'starLevel' | 'items' | 'cost' | 'metaTier'>

function matchUnitsForRow(match: MatchRowData): MatchUnitView[] {
  const canonical = match.enriched?.match.units ?? []
  if (canonical.length > 0) return canonical
  return match.units.map((name) => ({
    displayName: name,
    starLevel: null,
    items: [] as CanonicalItemSlot[],
    cost: null,
    metaTier: null,
  }))
}

function resolveMatchItemIconUrl(
  item: Pick<CanonicalItemSlot, 'displayName' | 'iconUrl' | 'name'>,
  resolveItem: (rawName: string) => ResolvedMatchItem,
): ResolvedMatchItem {
  const raw = item.displayName || item.name
  const resolved = resolveItem(raw)
  if (item.iconUrl) {
    return { ...resolved, iconUrl: item.iconUrl }
  }
  return resolved
}

function MatchItemIcon({
  item,
  resolveItem,
  onItemNavigate,
  size,
}: {
  item: Pick<CanonicalItemSlot, 'displayName' | 'iconUrl' | 'name'>
  resolveItem: (rawName: string) => ResolvedMatchItem
  onItemNavigate?: (guideName: string) => void
  size: number
}) {
  const resolved = resolveMatchItemIconUrl(item, resolveItem)

  return (
    <button
      type="button"
      title={onItemNavigate ? `${resolved.guideName} — view in Items` : resolved.guideName}
      aria-label={onItemNavigate ? `View ${resolved.guideName} in Items guide` : resolved.guideName}
      onClick={(e) => {
        e.stopPropagation()
        onItemNavigate?.(resolved.guideName)
      }}
      style={{
        padding: 0,
        margin: 0,
        border: 'none',
        background: 'transparent',
        cursor: onItemNavigate ? 'pointer' : 'default',
        borderRadius: 3,
        lineHeight: 0,
      }}
      onMouseEnter={(e) => {
        if (onItemNavigate) e.currentTarget.style.transform = 'scale(1.12)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)'
      }}
    >
      <GameIcon
        src={resolved.iconUrl}
        fallbackSrc={resolved.fallbackIconUrl}
        alt={resolved.guideName}
        width={size}
        height={size}
        style={{ borderRadius: 3, border: `1px solid ${C.border}`, display: 'block' }}
      />
    </button>
  )
}

/* ─── Unit chip with item icons ─── */
function MatchUnitChip({
  unit,
  matchId,
  unitIdx,
  getUnitIconUrl,
  resolveItem,
  onItemNavigate,
  onUnitNavigate,
  size = 32,
}: {
  unit: MatchUnitView
  matchId: string
  unitIdx: number
  getUnitIconUrl: (displayName: string) => string
  resolveItem: (rawName: string) => ResolvedMatchItem
  onItemNavigate?: (guideName: string) => void
  onUnitNavigate?: (displayName: string) => void
  size?: number
}) {
  const itemSize = Math.max(10, Math.round(size * 0.38))
  const items = unit.items ?? []
  const title = items.length
    ? `${unit.displayName}${unit.starLevel ? ` · ${unit.starLevel}★` : ''} · ${items.map((it) => it.displayName).join(', ')}`
    : `${unit.displayName}${unit.starLevel ? ` · ${unit.starLevel}★` : ''}`
  const unitNavTitle = onUnitNavigate
    ? `${unit.displayName} — view in Units`
    : title

  return (
    <div
      title={title}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}
    >
      <div style={{ position: 'relative' }}>
        <button
          type="button"
          title={unitNavTitle}
          aria-label={onUnitNavigate ? `View ${unit.displayName} in Units guide` : unit.displayName}
          onClick={(e) => {
            e.stopPropagation()
            onUnitNavigate?.(unit.displayName)
          }}
          style={{
            padding: 0,
            margin: 0,
            border: 'none',
            background: 'transparent',
            cursor: onUnitNavigate ? 'pointer' : 'default',
            borderRadius: 6,
            lineHeight: 0,
            position: 'relative',
          }}
          onMouseEnter={(e) => {
            if (onUnitNavigate) e.currentTarget.style.transform = 'scale(1.08)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
          }}
        >
          <GameIcon
            src={getUnitIconUrl(unit.displayName)}
            alt={unit.displayName}
            width={size}
            height={size}
            style={{ borderRadius: 6, border: `1px solid ${C.border}`, display: 'block' }}
          />
        </button>
        {(unit.starLevel ?? 0) > 1 && (
          <span style={{
            position: 'absolute', bottom: -2, right: -2,
            minWidth: 14, height: 14, padding: '0 3px',
            borderRadius: 4, fontSize: 9, fontWeight: 800,
            background: C.bg,
            border: `1px solid ${C.border}`,
            color: 'var(--color-placement-first)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {unit.starLevel}★
          </span>
        )}
      </div>
      {items.length > 0 && (
        <div style={{ display: 'flex', gap: 1, maxWidth: size + 8, justifyContent: 'center' }}>
          {items.slice(0, 3).map((item, itemIdx) => (
            <MatchItemIcon
              key={`${item.displayName}-${itemIdx}`}
              item={item}
              resolveItem={resolveItem}
              onItemNavigate={onItemNavigate}
              size={itemSize}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/* ─── Expanded match detail ─── */
function MatchRowDetail({
  match,
  getUnitIconUrl,
  resolveItem,
  onItemNavigate,
  onUnitNavigate,
  onAugmentNavigate,
  onTraitNavigate,
}: {
  match: MatchRowData
  getUnitIconUrl: (displayName: string) => string
  resolveItem: (rawName: string) => ResolvedMatchItem
  onItemNavigate?: (guideName: string) => void
  onUnitNavigate?: (displayName: string) => void
  onAugmentNavigate?: (displayName: string) => void
  onTraitNavigate?: (displayName: string) => void
}) {
  const enriched = match.enriched?.match
  const traits = enriched?.traits ?? []
  const augments = enriched?.augments ?? match.augments.map((name) => ({
    displayName: name,
    iconUrl: null as string | null,
    tier: null,
  }))
  const units = matchUnitsForRow(match)
  const queueLabel = formatQueueLabel(enriched?.queueId)
  const completeness = match.enriched?.validation.completeness

  const statPill = (label: string, value: string) => (
    <div style={{
      padding: '6px 10px', borderRadius: 6,
      background: C.bg, border: `1px solid ${C.border}`,
      minWidth: 72, textAlign: 'center',
    }}>
      <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: 14, fontWeight: 800, color: C.text }}>{value}</div>
      <div style={{ fontSize: 8, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.faint }}>{label}</div>
    </div>
  )

  return (
    <div style={{
      padding: '10px 12px 14px 45px',
      borderBottom: `1px solid ${C.border}`,
      background: 'color-mix(in srgb, var(--color-ally-card) 88%, var(--color-ally-bg))',
      animation: 'fadeSlideUp 0.2s ease-out both',
    }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {statPill('Level', String(match.level))}
        {statPill('Duration', formatDuration(match.duration))}
        {statPill('LP Δ', match.lpChange === null ? '—' : formatLpDelta(match.lpChange))}
        {statPill('LP After', match.lpAtEnd === null ? '—' : String(match.lpAtEnd))}
        {queueLabel ? statPill('Mode', queueLabel) : null}
        {completeness != null ? statPill('Data', `${Math.round(completeness)}%`) : null}
        {statPill('Played', formatPlayedAt(match.date))}
      </div>

      {match.comp && (
        <div style={{ fontSize: 11, color: C.muted, marginBottom: 10 }}>
          <span style={{ fontWeight: 700, color: C.text }}>{match.comp}</span>
        </div>
      )}

      {traits.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.faint, marginBottom: 6 }}>
            Traits
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {traits.map((trait) => (
              <button
                key={trait.rawId}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onTraitNavigate?.(trait.displayName)
                }}
                style={{
                  padding: '3px 8px', borderRadius: 4,
                  background: C.accentDim, border: `1px solid color-mix(in srgb, var(--color-ally-accent) 25%, transparent)`,
                  fontSize: 10, color: C.accent, fontWeight: 600,
                  cursor: onTraitNavigate ? 'pointer' : 'default',
                }}
              >
                {trait.displayName}
                <span style={{ color: C.muted, marginLeft: 4 }}>
                  {trait.numUnits}
                  {trait.tierTotal > 0 ? ` · T${trait.tierCurrent}/${trait.tierTotal}` : ''}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {augments.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.faint, marginBottom: 6 }}>
            Augments
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {augments.map((aug, i) => (
              <button
                key={`${aug.displayName}-${i}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onAugmentNavigate?.(aug.displayName)
                }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '4px 8px', borderRadius: 6,
                  background: C.bg, border: `1px solid ${C.border}`,
                  fontSize: 10, color: C.text, fontWeight: 600,
                  cursor: onAugmentNavigate ? 'pointer' : 'default',
                }}
              >
                {aug.iconUrl && (
                  <GameIcon src={aug.iconUrl} alt="" width={18} height={18} style={{ borderRadius: 4 }} />
                )}
                {aug.displayName}
                {'tier' in aug && aug.tier ? (
                  <span style={{ fontSize: 8, color: C.faint, textTransform: 'uppercase' }}>{aug.tier}</span>
                ) : null}
              </button>
            ))}
          </div>
        </div>
      )}

      {units.length > 0 && (
        <div>
          <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.faint, marginBottom: 8 }}>
            Board ({units.length} units)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {units.map((unit, unitIdx) => (
              <div
                key={`detail-${match.matchId}-${unit.displayName}-${unitIdx}`}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  padding: '8px 10px', borderRadius: 8,
                  background: C.bg, border: `1px solid ${C.border}`,
                  minWidth: 72,
                }}
              >
                <MatchUnitChip
                  unit={unit}
                  matchId={match.matchId}
                  unitIdx={unitIdx}
                  getUnitIconUrl={getUnitIconUrl}
                  resolveItem={resolveItem}
                  onItemNavigate={onItemNavigate}
                  onUnitNavigate={onUnitNavigate}
                  size={40}
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onUnitNavigate?.(unit.displayName)
                  }}
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: onUnitNavigate ? C.accent : C.text,
                    textAlign: 'center',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: onUnitNavigate ? 'pointer' : 'default',
                  }}
                >
                  {unit.displayName}
                </button>
                {unit.cost != null && (
                  <span style={{ fontSize: 9, color: C.faint }}>{unit.cost} cost</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {match.enriched && (!match.enriched.validation.valid || (completeness ?? 100) < 85) && (
        <div style={{ marginTop: 10 }}>
          <MatchRecordValidation validation={match.enriched.validation} />
        </div>
      )}
    </div>
  )
}

/* ─── Match row ─── */
function MatchRow({
  match,
  index,
  expanded,
  onToggle,
  getUnitIconUrl,
  resolveItem,
  onItemNavigate,
  onUnitNavigate,
  onAugmentNavigate,
  onTraitNavigate,
}: {
  match: MatchRowData
  index: number
  expanded: boolean
  onToggle: () => void
  getUnitIconUrl: (displayName: string) => string
  resolveItem: (rawName: string) => ResolvedMatchItem
  onItemNavigate?: (guideName: string) => void
  onUnitNavigate?: (displayName: string) => void
  onAugmentNavigate?: (displayName: string) => void
  onTraitNavigate?: (displayName: string) => void
}) {
  const isNonStandard = match.gameType !== 'standard'
  const gameTypeLabel = match.gameType === 'doubleup' ? 'Double Up' : match.gameType
  const canonicalAugments = match.enriched?.match.augments ?? []
  const units = matchUnitsForRow(match)
  const showValidation =
    match.enriched && (!match.enriched.validation.valid || match.enriched.validation.completeness < 85)

  return (
    <div>
    <div
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggle()
        }
      }}
      style={{
        display: 'grid',
        gridTemplateColumns: '32px 1fr 70px 70px 90px',
        gap: 10, alignItems: 'center',
        padding: '7px 12px',
        borderBottom: expanded ? 'none' : `1px solid ${C.border}`,
        borderLeft: `3px solid ${
          match.placement === 1 ? '#f59e0b'
          : match.placement <= 4 ? '#34d399'
          : '#ef4444'
        }`,
        transition: 'background 0.1s',
        animation: `fadeSlideUp 0.3s ease-out ${0.1 + index * 0.03}s both`,
        cursor: 'pointer',
        background: expanded ? 'rgba(255,255,255,0.03)' : 'transparent',
      }}
      onMouseEnter={e => { if (!expanded) e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}
      onMouseLeave={e => { if (!expanded) e.currentTarget.style.background = expanded ? 'rgba(255,255,255,0.03)' : 'transparent' }}
    >
      {/* Placement */}
      <div style={{
        width: 28, height: 28, borderRadius: 6,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'Rajdhani, sans-serif', fontSize: 12, fontWeight: 800,
        color:  match.placement === 1 ? '#f59e0b'
           : match.placement <= 4 ? C.chartGreen
           : C.chartRed,
        background: match.placement === 1 ? 'rgba(245,158,11,0.1)'
           : match.placement <= 4 ? C.winDim
           : C.lossDim,
        border: `1px solid ${
          match.placement === 1 ? 'rgba(245,158,11,0.3)'
          : match.placement <= 4 ? 'rgba(52,211,153,0.3)'
          : 'rgba(239,68,68,0.2)'
        }`,
        transition: 'transform 0.15s ease',
        cursor: 'pointer',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.15)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)' }}
      >
        <span>{match.placement}</span>
        <span style={{ fontSize: 8, fontWeight: 600, opacity: 0.7 }}>Lv.{match.level}</span>
      </div>

      {/* Meta */}
      <div>
        <div style={{ fontSize: 10, color: C.muted, marginBottom: 1, display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>{formatTimeAgo(match.date)} · {formatDuration(match.duration)}</span>
          {isNonStandard && (
            <span style={{
              padding: '1px 5px', borderRadius: 3,
              background: 'rgba(0,212,255,0.15)', border: '1px solid rgba(0,212,255,0.3)',
              color: C.accent, fontSize: 8, fontWeight: 700, letterSpacing: '0.05em',
            }}>
              {gameTypeLabel}
            </span>
          )}
          {showValidation && match.enriched && (
            <MatchRecordValidation validation={match.enriched.validation} compact />
          )}
        </div>
        {match.augments.length > 0 && (
          <div style={{
            display: 'flex', gap: 4, marginTop: 2,
            overflow: 'hidden', flexWrap: 'nowrap',
          }}>
            {(canonicalAugments.length > 0
              ? canonicalAugments
              : match.augments.map((name) => ({ displayName: name, iconUrl: null as string | null }))
            ).slice(0, 3).map((aug, i) => (
              <span
                key={i}
                title={aug.displayName}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 3,
                  padding: '1px 5px', borderRadius: 3,
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  color: C.muted, fontSize: 8, fontWeight: 600,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  fontFamily: 'Rajdhani, sans-serif',
                }}
              >
                {aug.iconUrl && (
                  <img src={aug.iconUrl} alt="" width={14} height={14} style={{ borderRadius: 2 }} />
                )}
                {aug.displayName}
              </span>
            ))}
            {match.augments.length > 3 && (
              <span style={{ fontSize: 8, color: C.faint }}>+{match.augments.length - 3}</span>
            )}
          </div>
        )}
        {match.traits.length > 0 && (
          <div style={{display:'flex', gap:'3px', flexWrap:'wrap', marginTop:'4px'}}>
            {match.traits.slice(0, 4).map(trait => {
              const clean = trait.replace(/^TFT\d+_/, '').replace(/([A-Z])/g, ' $1').trim()
              return (
                <div key={trait} title={clean} style={{
                  display:'flex', alignItems:'center', gap:'3px',
                  padding:'2px 6px', borderRadius:'4px',
                  background:'#1a1a2e', border:'1px solid #2a2a50',
                  fontSize:'10px', color:'#aaa'
                }}>
                  {clean}
                </div>
              )
            })}
          </div>
        )}
        {(units.length > 0) && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6, alignItems: 'flex-end' }}>
            {units.map((unit, unitIdx) => (
              <MatchUnitChip
                key={`${match.matchId}-${unit.displayName}-${unitIdx}`}
                unit={unit}
                matchId={match.matchId}
                unitIdx={unitIdx}
                getUnitIconUrl={getUnitIconUrl}
                resolveItem={resolveItem}
                onItemNavigate={onItemNavigate}
                onUnitNavigate={onUnitNavigate}
              />
            ))}
            <span style={{ fontSize: 9, color: C.faint, alignSelf: 'center', marginLeft: 2 }}>
              {expanded ? '▲' : '▼'}
            </span>
          </div>
        )}
      </div>

      {/* LP delta */}
      <div style={{
        fontFamily: 'Rajdhani, sans-serif', fontSize: 15, fontWeight: 900,
        color: match.lpChange === null ? C.muted : match.result === 'loss' ? C.loss : C.win,
        textAlign: 'center',
        letterSpacing: '-0.01em',
      }}>
        {match.lpChange === null ? '—' : formatLpDelta(match.lpChange)}
      </div>

      {/* Cumulative LP */}
      <div style={{
        fontFamily: 'Rajdhani, sans-serif', fontSize: 11,
        color: C.muted, textAlign: 'right',
      }}>
        {match.lpAtEnd === null ? '—' : `${match.lpAtEnd} LP`}
      </div>

      {/* Result text */}
      <div style={{
        textAlign: 'center',
        fontFamily: 'Rajdhani, sans-serif',
        fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
        color: match.result === 'win' ? C.win : C.loss,
      }}>
        {match.result === 'win' ? 'TOP 4' : 'BOT 4'}
      </div>
    </div>
    {expanded && (
      <MatchRowDetail
        match={match}
        getUnitIconUrl={getUnitIconUrl}
        resolveItem={resolveItem}
        onItemNavigate={onItemNavigate}
        onUnitNavigate={onUnitNavigate}
        onAugmentNavigate={onAugmentNavigate}
        onTraitNavigate={onTraitNavigate}
      />
    )}
    </div>
  )
}

/* ─── Infinite scroll sentinel ─── */
function useScrollSentinel(
  ref: React.RefObject<HTMLDivElement | null>,
  onIntersect: () => void,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) onIntersect() },
      { threshold: 0.1 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, onIntersect, enabled])
}

/* ─── Error State Types ─── */
type ErrorState = {
  message: string
  action: string
  retryable: boolean
  isOffline: boolean
  hasCachedData: boolean
} | null

/* ═══════════════════════════════════════════════════════════════
   MatchHistory
═══════════════════════════════════════════════════════════════ */
export interface MatchHistoryProps {
  summonerSearchPrefill?: string | null
  onSummonerSearchPrefillApplied?: () => void
  expandedMatchId?: string | null
  onExpandedMatchIdChange?: (matchId: string | null) => void
  onItemNavigate?: (itemName: string) => void
  onUnitNavigate?: (unitName: string) => void
  onAugmentNavigate?: (augmentName: string) => void
  onTraitNavigate?: (traitName: string) => void
}

export function MatchHistory({
  summonerSearchPrefill = null,
  onSummonerSearchPrefillApplied,
  expandedMatchId: expandedMatchIdProp = null,
  onExpandedMatchIdChange,
  onItemNavigate,
  onUnitNavigate,
  onAugmentNavigate,
  onTraitNavigate,
}: MatchHistoryProps) {
  const selectedPlayer = useAppStore(s => s.selectedPlayer)
  const storeRegion     = useAppStore(s => s.settings.region)
  const setSelectedPlayer = useAppStore(s => s.setSelectedPlayer)

  const [matches, setMatches]       = useState<MatchRowData[]>([])
  const [loading, setLoading]         = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError]             = useState<ErrorState>(null)
  const [hasMore, setHasMore]          = useState(true)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)
  const expandedRowRef = useRef<HTMLDivElement | null>(null)
  const loadInFlightRef = useRef(false)
  const loadGenerationRef = useRef(0)
  const historyOffsetRef = useRef(0)
  const [searchQuery, setSearchQuery]    = useState('')
  const [searchRegion, setSearchRegion]  = useState<RiotRegion>(storeRegion)
  const [searching, setSearching]        = useState(false)
  const [searchErr, setSearchErr]        = useState<string | null>(null)
  const [isRetrying, setIsRetrying]      = useState(false)
  const [isShowingCached, setIsShowingCached] = useState(false)

  const summonerExamples = useMemo(() => [...EXAMPLE_SUMMONERS], [])
  const tft = useTFTData()
  const rosterUnitIcons = useMemo(
    () => buildRosterUnitIconIndex(buildUnitGuideEntries(tft)),
    [tft],
  )
  const itemGuideEntries = useMemo(() => buildItemGuideEntries(tft), [tft])
  const rosterItemIcons = useMemo(
    () => buildRosterItemIconIndex(itemGuideEntries),
    [itemGuideEntries],
  )
  const getUnitIconUrl = useCallback(
    (displayName: string) => resolveRosterUnitIconUrl(displayName, rosterUnitIcons),
    [rosterUnitIcons],
  )
  const resolveItem = useCallback(
    (rawName: string) => resolveMatchItem(rawName, rosterItemIcons, itemGuideEntries),
    [rosterItemIcons, itemGuideEntries],
  )
  const [internalExpandedMatchId, setInternalExpandedMatchId] = useState<string | null>(null)
  const expandedMatchId = onExpandedMatchIdChange != null ? expandedMatchIdProp : internalExpandedMatchId
  const toggleExpandedMatch = useCallback((matchId: string) => {
    const next = expandedMatchId === matchId ? null : matchId
    if (onExpandedMatchIdChange) {
      onExpandedMatchIdChange(next)
    } else {
      setInternalExpandedMatchId(next)
    }
  }, [expandedMatchId, onExpandedMatchIdChange])
  const { placeholderAnimated: mhSearchPlaceholder } = useTypewriterPlaceholder(
    summonerExamples,
    searchQuery.length > 0,
  )

  useEffect(() => {
    if (!expandedMatchId || !expandedRowRef.current) return
    expandedRowRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [expandedMatchId])

  useEffect(() => { setSearchRegion(storeRegion) }, [storeRegion])

  useEffect(() => {
    if (summonerSearchPrefill == null || !String(summonerSearchPrefill).trim()) return
    setSearchQuery(String(summonerSearchPrefill).trim())
    onSummonerSearchPrefillApplied?.()
  }, [summonerSearchPrefill, onSummonerSearchPrefillApplied])

  /* ─── Search ─── */
  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setSearching(true); setSearchErr(null)
    console.log('[MH] handleSearch called:', { searchQuery: searchQuery.trim(), searchRegion })
    try {
      const card = await fetchPlayerCard(searchQuery.trim(), searchRegion)
      console.log('[DEBUG] playerCard:', JSON.stringify(card))
      console.log('[MH] fetchPlayerCard returned:', card)
      setSelectedPlayer(card)
    } catch (err) {
      console.error('[MH] handleSearch error:', err)
      setSearchErr(err instanceof Error ? err.message : 'Player not found')
    } finally {
      setSearching(false)
    }
  }

  const LIMIT = 30

  /* ─── Error Handler ─── */
  function handleError(err: unknown): ErrorState {
    const error = err instanceof Error ? err : new Error(String(err))
    const message = getUserFriendlyErrorMessage(error)
    const action = getErrorActionText(error)
    const retryable = isRetryableError(error)
    const isOffline = !isOnline()
    const hasCachedData = selectedPlayer?.puuid
      ? hasCachedMatchHistory(selectedPlayer.puuid, storeRegion)
      : false

    return {
      message,
      action,
      retryable,
      isOffline,
      hasCachedData,
    }
  }

  /* ─── Retry Handler ─── */
  async function handleRetry() {
    if (!selectedPlayer?.puuid) return

    setIsRetrying(true)
    setError(null)

    try {
      await initialLoad()
    } catch (err) {
      setError(handleError(err))
    } finally {
      setIsRetrying(false)
    }
  }

  /* ─── Load Cached Data ─── */
  function loadCachedData() {
    if (!selectedPlayer?.puuid) return

    const cached = getCachedMatchHistory(selectedPlayer.puuid, storeRegion, LIMIT, 0)

    if (cached && cached.length > 0) {
      const startLp = (selectedPlayer.lp ?? 0) as number
      const enriched = enrichCachedLegacyMatches(cached)
      const computedRows = buildMatchRowsFromEnriched(
        enriched,
        startLp,
        selectedPlayer?.rank ?? '',
        selectedPlayer?.tier ?? '',
      )
      setMatches(computedRows)
      setHasMore(false) // Can't load more from cache
      setError(null)
      setIsShowingCached(true)
    } else {
      setError({
        message: 'No cached data available',
        action: 'Please connect to the internet to load match history',
        retryable: true,
        isOffline: true,
        hasCachedData: false,
      })
    }
  }

  /* ─── Initial load ─── */
  async function initialLoad() {
    if (!selectedPlayer?.puuid) { setLoading(false); return }
    loadGenerationRef.current += 1
    const generation = loadGenerationRef.current
    historyOffsetRef.current = 0
    setLoading(true); setError(null)
    try {
      const enriched = await fetchEnrichedPlayerMatchHistory(
        selectedPlayer.puuid,
        storeRegion,
        LIMIT,
        0,
        () => {},
        { forceRefresh: true, offlineMode: false },
      )
      if (generation !== loadGenerationRef.current) return

      const startLp = (selectedPlayer.lp ?? 0) as number
      const computedRows = buildMatchRowsFromEnriched(
        enriched,
        startLp,
        selectedPlayer?.rank ?? '',
        selectedPlayer?.tier ?? '',
      )
      setMatches(computedRows)
      historyOffsetRef.current = enriched.length
      setHasMore(enriched.length === LIMIT)
      setIsShowingCached(false)
    } catch (err) {
      if (generation !== loadGenerationRef.current) return
      setError(handleError(err))

      if (selectedPlayer?.puuid && hasCachedMatchHistory(selectedPlayer.puuid, storeRegion)) {
        loadCachedData()
      }
    } finally {
      if (generation === loadGenerationRef.current) {
        setLoading(false)
      }
    }
  }

  /* ─── Load more (pagination) ─── */
  const loadMore = useCallback(async () => {
    if (loadInFlightRef.current || loadingMore || !hasMore || !selectedPlayer?.puuid) return
    loadInFlightRef.current = true
    const generation = loadGenerationRef.current
    setLoadingMore(true)
    try {
      const offset = historyOffsetRef.current
      const enriched = await fetchEnrichedPlayerMatchHistory(
        selectedPlayer.puuid,
        storeRegion,
        LIMIT,
        offset,
        () => {},
        { forceRefresh: false, offlineMode: false },
      )
      if (generation !== loadGenerationRef.current) return
      if (enriched.length === 0) { setHasMore(false); return }

      const anchor = matches[matches.length - 1]
      let runningLp: number | null = anchor?.lpAtEnd ?? (selectedPlayer.lp ?? null)
      if (runningLp !== null && anchor?.lpChange != null) {
        runningLp -= anchor.lpChange
      }

      const newRows = enriched.map((e) => {
        const placement = resolveMatchPlacement(e.match.placement)
        const lpChange = resolveMatchLpChange(e, placement)
        const lpAtEnd = runningLp
        if (lpChange !== null && runningLp !== null) {
          runningLp -= lpChange
        } else if (lpChange === null && isRankedTftQueue(e.match.queueId)) {
          runningLp = null
        }
        return {
          ...buildRowFromEnriched(e, lpAtEnd, placement, lpChange),
          rank: selectedPlayer?.rank ?? '',
          tier: selectedPlayer?.tier ?? '',
        }
      })

      let appended = 0
      setMatches((prev) => {
        const seen = new Set(prev.map((m) => m.matchId))
        const unique = newRows.filter((r) => !seen.has(r.matchId))
        appended = unique.length
        return [...prev, ...unique]
      })
      historyOffsetRef.current = offset + enriched.length
      setHasMore(enriched.length === LIMIT && appended > 0)
    } catch {
      if (generation === loadGenerationRef.current) {
        setHasMore(false)
      }
    } finally {
      loadInFlightRef.current = false
      if (generation === loadGenerationRef.current) {
        setLoadingMore(false)
      }
    }
  }, [hasMore, loadingMore, matches, selectedPlayer, storeRegion])

  useEffect(() => { initialLoad() }, [selectedPlayer?.puuid, storeRegion])
  useScrollSentinel(loadMoreRef, loadMore, hasMore && !loadingMore && !loading)

  /* ─── Queue filter tabs ─── */
  const QUEUE_FILTERS = ['All', 'Ranked', 'Normal', 'Hyper Roll', 'Double Up'] as const
  const [queueFilter, setQueueFilter] = useState<typeof QUEUE_FILTERS[number]>('All')

  /* ─── Filtered matches ─── */
  const filteredMatches = useMemo(() => {
    if (queueFilter === 'All') return matches
    return matches.filter(m => {
      const gameType = m.gameType.toLowerCase()
      switch (queueFilter) {
        case 'Ranked': return gameType === 'standard'
        case 'Normal': return gameType === 'normal'
        case 'Hyper Roll': return gameType === 'hyperroll'
        case 'Double Up': return gameType === 'doubleup'
        default: return true
      }
    })
  }, [matches, queueFilter])

  /* ─── Stats calculations ─── */
  const stats = useMemo(() => {
    if (filteredMatches.length === 0) {
      return { avgPlace: 0, top4Rate: 0, winRate: 0 }
    }
    const total = filteredMatches.length
    const avgPlace = filteredMatches.reduce((sum, m) => sum + m.placement, 0) / total
    const top4Count = filteredMatches.filter(m => m.placement <= 4).length
    const winCount = filteredMatches.filter(m => m.placement === 1).length
    return {
      avgPlace: Math.round(avgPlace * 10) / 10,
      top4Rate: Math.round((top4Count / total) * 100),
      winRate: Math.round((winCount / total) * 100),
    }
  }, [filteredMatches])

  /* ─── Placement badge color ─── */
  function getPlacementBadgeColor(placement: number): string {
    if (placement === 1) return '#f0b429' // gold
    if (placement === 2) return '#ffd700' // yellow
    if (placement <= 4) return '#1dc93d' // green
    return '#ef4444' // red
  }

  /* ─── Placement distribution data ─── */
  const placementDistribution = useMemo(() => {
    const distribution = Array.from({ length: 8 }, (_, i) => ({
      placement: i + 1,
      count: filteredMatches.filter(m => m.placement === i + 1).length,
    }))
    return distribution
  }, [filteredMatches])

  /* ─── Rank abbreviation helper ─── */
  function formatRankAbbreviation(tier: string, rank: string): string {
    if (!tier || !rank) return ''
    const tierMap: Record<string, string> = {
      'Challenger': 'C',
      'Grandmaster': 'GM',
      'Master': 'M',
      'Diamond': 'D',
      'Platinum': 'P',
      'Gold': 'G',
      'Silver': 'S',
      'Bronze': 'B',
      'Iron': 'I',
    }
    const tierAbbr = tierMap[tier] || tier.charAt(0)
    return `${tierAbbr}${rank}`
  }

  /* ─── LP chart data ─── */
  const chartData = useMemo((): Array<MatchRowData & { x: string; label: string; rankAbbr: string }> => {
    if (!matches.length) return []
    return [...matches]
      .reverse()
      .filter((m) => m.lpAtEnd !== null)
      .map((m) => ({
      ...m,
      x: m.date,
      label: new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      rankAbbr: formatRankAbbreviation(m.tier, m.rank)
    }))
  }, [matches])

  /* ─── Guard: no player selected ─── */
  if (!selectedPlayer?.puuid) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', height: '100%', gap: 20, padding: 32,
        background: C.bg,
      }}>
        {/* Title */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ color: C.text, fontFamily: 'Rajdhani, sans-serif', fontSize: 22, fontWeight: 800, letterSpacing: '0.05em' }}>
            MATCH HISTORY
          </div>
          <div style={{ color: C.muted, fontFamily: 'Rajdhani, sans-serif', fontSize: 12, letterSpacing: '0.08em' }}>
            Search a summoner to view LP progression
          </div>
        </div>

        {/* Search form */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, width: '100%', maxWidth: 460 }}>
          <SearchInputWithSuggestions
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={mhSearchPlaceholder || 'Summoner name…'}
            kinds={['summoner']}
            wrapperClassName="relative flex-1"
            listZIndex={300}
            leftSlot={
              <svg style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', opacity: 0.4, pointerEvents: 'none', zIndex: 1 }}
                viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                className="w-4 h-4">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            }
            inputStyle={{
              width: '100%', background: C.surface, border: `1px solid ${C.border}`,
              borderRadius: 8, padding: '9px 12px 9px 34px',
              color: C.text, fontSize: 13, fontFamily: 'Rajdhani, sans-serif',
              outline: 'none', transition: 'border-color 0.15s',
              boxSizing: 'border-box',
            }}
            onFocus={(e) => { e.target.style.borderColor = C.accent }}
            onBlur={(e) => { e.target.style.borderColor = C.border }}
          />
          <select
            value={searchRegion}
            onChange={e => setSearchRegion(e.target.value as RiotRegion)}
            style={{
              background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8,
              padding: '0 10px', color: C.text, fontSize: 13, fontFamily: 'Rajdhani, sans-serif',
              outline: 'none', cursor: 'pointer',
            }}
          >
            {REGIONS.map(r => (
              <option key={r.value} value={r.value} style={{ background: C.surface }}>{r.label}</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={searching}
            aria-label={searching ? 'Searching for summoner' : 'Search summoner'}
            style={{
              background: C.accent, border: 'none', borderRadius: 8,
              padding: '0 16px', color: '#000', fontSize: 13,
              fontFamily: 'Rajdhani, sans-serif', fontWeight: 800, letterSpacing: '0.04em',
              cursor: searching ? 'default' : 'pointer', opacity: searching ? 0.6 : 1, transition: 'opacity 0.15s',
              display: 'flex', alignItems: 'center', gap: 6,
            }}
          >
            {searching ? (
              <>
                <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid #000', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                <span>Searching...</span>
              </>
            ) : (
              'Search'
            )}
          </button>
        </form>

        {searchErr && (
          <div style={{
            color: C.loss, fontFamily: 'Rajdhani, sans-serif', fontSize: 12,
            padding: '6px 14px', background: 'rgba(239,68,68,0.1)', border: `1px solid rgba(239,68,68,0.25)`,
            borderRadius: 6,
          }}>
            {searchErr}
          </div>
        )}

        {/* Spinner keyframes */}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      background: C.bg, fontFamily: 'Rajdhani, sans-serif',
    }}>
      {/* Two-column header */}
      <div style={{
        display: 'flex',
        borderBottom: `1px solid ${C.border}`,
        background: C.surface,
        flexShrink: 0,
      }}>
        {/* LEFT PANEL - Player Profile */}
        <div style={{
          width: 220,
          padding: '16px',
          borderRight: `1px solid ${C.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}>
          {/* Avatar */}
          <div style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: '#1a1a2e',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `2px solid ${C.border}`,
            animation: 'glow 3s infinite',
          }}>
            {selectedPlayer.profileIconId ? (
              <img
                src={`https://ddragon.leagueoflegends.com/cdn/14.1.1/img/profileicon/${selectedPlayer.profileIconId}.png`}
                style={{width:'80px', height:'80px', borderRadius:'50%', objectFit:'cover', border:'2px solid var(--color-ally-accent)40'}}
                onError={(e) => { e.currentTarget.style.display='none' }}
              />
            ) : (
              <span style={{ color: C.muted, fontSize: 24, fontWeight: 700 }}>
                {selectedPlayer.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Player name */}
          <div style={{ textAlign: 'center' }}>
            <div style={{
              color: C.text,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: '0.02em',
              marginBottom: 2,
            }}>
              {selectedPlayer.name}
            </div>
            <div style={{ color: C.muted, fontSize: 11 }}>
              {selectedPlayer.tier && selectedPlayer.rank ? `${selectedPlayer.tier} ${selectedPlayer.rank}` : 'Unranked'}
            </div>
          </div>

          {/* Rank display - clean text */}
          <div style={{ textAlign: 'center' }}>
            <div style={{
              color: 'var(--color-ally-accent)',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              marginBottom: 2,
            }}>
              {selectedPlayer.tier || 'Unranked'} {selectedPlayer.rank || ''}
            </div>
            <div style={{ color: '#888', fontSize: 11 }}>
              {selectedPlayer.lp ?? 0} LP
            </div>
          </div>

          {/* Region badge */}
          <div style={{
            padding: '3px 10px',
            borderRadius: 4,
            background: 'rgba(255,255,255,0.05)',
            border: `1px solid ${C.border}`,
            color: C.muted,
            fontSize: 10,
            fontWeight: 600,
            textAlign: 'center',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}>
            {REGIONS.find(r => r.value === storeRegion)?.label || storeRegion}
          </div>

          {/* Summary stats */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-around',
            padding: '8px 0',
            borderTop: `1px solid ${C.border}`,
            borderBottom: `1px solid ${C.border}`,
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#f59e0b', fontSize: 28, fontWeight: 700 }}>
                {stats.avgPlace}
              </div>
              <div style={{ color: 'var(--color-ally-inactive)', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                AVG PLACE
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: C.accent, fontSize: 28, fontWeight: 700 }}>
                {stats.top4Rate}%
              </div>
              <div style={{ color: 'var(--color-ally-inactive)', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                TOP 4%
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: C.win, fontSize: 28, fontWeight: 700 }}>
                {stats.winRate}%
              </div>
              <div style={{ color: 'var(--color-ally-inactive)', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                WIN%
              </div>
            </div>
          </div>

          {/* "Last X Games" label */}
          <div style={{
            color: C.faint,
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            textAlign: 'center',
          }}>
            Last {filteredMatches.length} Games
          </div>
        </div>

        {/* RIGHT PANEL - Stats & Charts */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          padding: '16px',
          gap: 16,
        }}>
          {/* Queue filter tabs */}
          <div style={{ display: 'flex', gap: 6 }}>
            {QUEUE_FILTERS.map(filter => (
              <button
                key={filter}
                onClick={() => setQueueFilter(filter)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 0,
                  fontSize: 11,
                  fontWeight: 700,
                  border: 'none',
                  background: 'transparent',
                  color: queueFilter === filter ? 'var(--color-ally-accent)' : '#555',
                  cursor: 'pointer',
                  transition: 'all 0.12s',
                  fontFamily: 'Rajdhani, sans-serif',
                  letterSpacing: '0.04em',
                  borderBottom: queueFilter === filter ? '2px solid var(--color-ally-accent)' : '2px solid transparent',
                }}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* LP History chart */}
          <div style={{
            borderBottom: `1px solid ${C.border}`,
            paddingBottom: 12,
          }}>
            <div style={{
              fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: C.muted, marginBottom: 8,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span>LP Progression · {chartData.length} games</span>
              {isShowingCached && (
                <span style={{
                  padding: '2px 6px',
                  background: 'rgba(255,193,7,0.1)',
                  border: '1px solid rgba(255,193,7,0.3)',
                  color: '#ffc107',
                  borderRadius: 3,
                  fontSize: 8,
                  fontWeight: 600,
                }}>
                  CACHED DATA
                </span>
              )}
            </div>
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height={140}>
                <LineChart data={chartData} margin={{ top: 4, right: 12, bottom: 0, left: -16 }}>
                  <defs>
                    <linearGradient id="liquidGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={C.chartCyan} stopOpacity="0.3" />
                      <stop offset="50%" stopColor="var(--color-ally-accent)" stopOpacity="0.15" />
                      <stop offset="100%" stopColor={C.chartCyan} stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={C.chartCyan} />
                      <stop offset="50%" stopColor="var(--color-ally-accent)" />
                      <stop offset="100%" stopColor={C.chartCyan} />
                    </linearGradient>
                    <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} opacity={0.3} />
                  <XAxis
                    dataKey="x"
                    tick={{ fontSize: 9, fill: 'var(--color-ally-inactive)', fontFamily: 'Rajdhani, sans-serif' }}
                    tickLine={false} axisLine={false}
                    tickFormatter={(v) => new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fontSize: 9, fill: C.muted, fontFamily: 'Rajdhani, sans-serif' }}
                    tickLine={false} axisLine={false} width={38}
                    tickFormatter={(v) => {
                      const match = chartData.find(m => m.lpAtEnd === v)
                      return match?.rankAbbr || ''
                    }}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <ReferenceLine y={0} stroke={C.border} strokeDasharray="2 2" opacity={0.5} />
                  <Area
                    type="monotone"
                    dataKey="lpAtEnd"
                    stroke="none"
                    fill="url(#liquidGradient)"
                    animationDuration={800}
                    animationEasing="ease-in-out"
                  />
                  <Line
                    type="monotone"
                    dataKey="lpAtEnd"
                    stroke="url(#lineGradient)"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    dot={<LiquidLPDot />}
                    activeDot={{ r: 6, fill: C.accent, stroke: C.chartCyan, strokeWidth: 2 }}
                    animationDuration={800}
                    animationEasing="ease-in-out"
                    filter="url(#softGlow)"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{
                height: 140, display: 'flex', alignItems: 'center',
                justifyContent: 'center', color: C.muted, fontSize: 12,
              }}>
                Not enough data for graph
              </div>
            )}
          </div>

          {/* Last 20 Games placement badge grid */}
          <div>
            <div style={{
              fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: C.muted, marginBottom: 8,
            }}>
              Last 20 Games
            </div>
            <div style={{
              display: 'flex',
              gap: 4,
              flexWrap: 'wrap',
            }}>
              {filteredMatches.slice(0, 20).map((match) => (
                <div
                  key={match.matchId}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 4,
                    background: getPlacementBadgeColor(match.placement) + '20',
                    border: `1px solid ${getPlacementBadgeColor(match.placement)}60`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 800,
                    color: getPlacementBadgeColor(match.placement),
                    fontFamily: 'Rajdhani, sans-serif',
                  }}
                >
                  {match.placement}
                </div>
              ))}
            </div>
          </div>

          {/* Stat pills */}
          <div style={{
            display: 'flex',
            gap: 12,
            justifyContent: 'center',
          }}>
            <div style={{
              padding: '6px 16px',
              borderRadius: 20,
              background: 'rgba(245,158,11,0.1)',
              border: '1px solid rgba(245,158,11,0.3)',
              color: '#f59e0b',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.04em',
              transition: 'box-shadow 0.15s ease',
              cursor: 'default',
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 12px #f59e0b' }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none' }}
            >
              Avg Place · {stats.avgPlace}
            </div>
            <div style={{
              padding: '6px 16px',
              borderRadius: 20,
              background: C.accentDim,
              border: `1px solid ${C.accent}40`,
              color: C.accent,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.04em',
              transition: 'box-shadow 0.15s ease',
              cursor: 'default',
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 12px var(--color-ally-accent)' }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none' }}
            >
              Top 4 Rate · {stats.top4Rate}%
            </div>
            <div style={{
              padding: '6px 16px',
              borderRadius: 20,
              background: C.winDim,
              border: '1px solid rgba(52,211,153,0.3)',
              color: C.win,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.04em',
              transition: 'box-shadow 0.15s ease',
              cursor: 'default',
            }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 12px #34d399' }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none' }}
            >
              Win Rate · {stats.winRate}%
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div>{Array.from({ length: 8 }).map((_, i) => <RowSkeleton key={i} />)}</div>
      ) : error ? (
        <ErrorDisplay
          error={error}
          onRetry={handleRetry}
          onLoadCached={loadCachedData}
          isRetrying={isRetrying}
        />
      ) : filteredMatches.length === 0 ? (
        <EmptyState message="No matches found for this player" />
      ) : (
        <>
          {/* Placement distribution chart */}
          <div style={{
            padding: '12px 16px',
            borderBottom: `1px solid ${C.border}`,
            background: C.surface,
            borderRadius: 8,
          }}>
            <div style={{
              fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: C.muted, marginBottom: 8,
            }}>
              Placement Distribution
            </div>
            <div style={{display:'flex', alignItems:'flex-end', gap:'6px', height:'80px', padding:'0 4px'}}>
              {[1,2,3,4,5,6,7,8].map(p => {
                const entry = placementDistribution.find(d => d.placement === p)
                const count = entry?.count ?? 0
                const maxCount = Math.max(...placementDistribution.map(d => d.count), 1)
                const height = count > 0 ? Math.min((count / maxCount) * 80, 80) : 0
                let color = C.faint // gray for 5-8
                if (p === 1) color = C.accent // cyan for 1st
                else if (p === 2) color = C.chartCyan // lighter cyan for 2nd
                else if (p <= 4) color = C.win // green for 3-4
                return (
                  <div
                    key={p}
                    style={{
                      width: '40px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <div style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: color,
                    }}>
                      {count}
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: `${height}px`,
                        background: color,
                        borderRadius: '3px 3px 0 0',
                        minHeight: count > 0 ? 4 : 0,
                      }}
                    />
                    <div style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: C.muted,
                    }}>
                      {p}{p === 1 ? 'st' : p === 2 ? 'nd' : p === 3 ? 'rd' : 'th'}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Match list */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {/* Column header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '32px 1fr 70px 70px 90px',
              gap: 10, padding: '5px 12px',
              borderBottom: `1px solid ${C.border}`,
              fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
              textTransform: 'uppercase', fontFamily: 'Rajdhani, sans-serif',
              color: C.faint, position: 'sticky', top: 0,
              background: C.surface, zIndex: 1,
            }}>
              <span>#</span>
              <span>Game</span>
              <span style={{ textAlign: 'center' }}>LP</span>
              <span style={{ textAlign: 'right' }}>Total</span>
              <span style={{ textAlign: 'center' }}>Result</span>
            </div>

            {filteredMatches.map((m, idx) => (
              <div key={m.matchId} ref={expandedMatchId === m.matchId ? expandedRowRef : undefined}>
                <MatchRow
                  match={m}
                  index={idx}
                  expanded={expandedMatchId === m.matchId}
                  onToggle={() => toggleExpandedMatch(m.matchId)}
                  getUnitIconUrl={getUnitIconUrl}
                  resolveItem={resolveItem}
                  onItemNavigate={onItemNavigate}
                  onUnitNavigate={onUnitNavigate}
                  onAugmentNavigate={onAugmentNavigate}
                  onTraitNavigate={onTraitNavigate}
                />
              </div>
            ))}

            {/* Infinite scroll sentinel */}
            <div ref={loadMoreRef} style={{ padding: '12px', textAlign: 'center' }}>
              {loadingMore && (
                <span style={{ color: C.muted, fontSize: 11 }}>Loading more…</span>
              )}
              {!hasMore && filteredMatches.length > 0 && (
                <span style={{ color: C.faint, fontSize: 11 }}>All games loaded</span>
              )}
            </div>
          </div>
        </>
      )}

      <style>{`
        .scroll-memo ::-webkit-scrollbar { width: 4px; }
        .scroll-memo ::-webkit-scrollbar-track { background: transparent; }
        .scroll-memo ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 8px var(--color-ally-accent)40; }
          50% { box-shadow: 0 0 20px var(--color-ally-accent)aa; }
        }
        @keyframes liquidWave {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }
        @keyframes softBloom {
          0% { transform: scale(0.8); opacity: 0; }
          50% { transform: scale(1.1); opacity: 0.8; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes ripple {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  )
}