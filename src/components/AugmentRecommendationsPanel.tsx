import { Sparkles } from 'lucide-react'
import clsx from 'clsx'
import { GameIcon } from '@/components/GameIcon'
import { RecommendationExplanation } from '@/ui/components/RecommendationExplanation'
import {
  useIntentAugmentRecommendations,
  type BlendedIntent,
} from '@/hooks/useIntentAugmentRecommendations'
import { useRecommendationDecisionFeedback } from '@/ui/recommendations/useRecommendationDecisionFeedback'
import type { RecommendationSurface } from '@/engine/recommendations/evaluation'
import { augmentIconUrl } from '@/utils/augmentDisplay'
import {
  guideAccentPillStyle,
  guideCardBaseStyle,
  guideFilterButtonStyle,
  guideIconFrameStyle,
  guideSectionLabelStyle,
  GUIDE_COLORS,
  setGuideCardHover,
} from '@/lib/guideTokens'
import { RECOMMENDATION_INTENTS, type RecommendationIntent } from '@/types/recommendationIntent'
import type { FormattedEntityRecommendation } from '@/ui/recommendations/formatExplanation'
import type { TftGameState } from '@/types/tft'

type AugmentRecommendationsPanelProps = {
  intent: RecommendationIntent
  blendedIntent?: BlendedIntent | null
  onIntentChange?: (intent: RecommendationIntent) => void
  showIntentPicker?: boolean
  compact?: boolean
  compressionMode?: boolean
  gameState?: TftGameState | null
  surface?: RecommendationSurface
  limit?: number
  className?: string
  onRecommendationClicked?: (canonicalId: string) => void
  onRecommendationIgnored?: (canonicalId: string) => void
}

function AugmentPickRow({
  pick,
  intent,
  compact,
  compressionMode,
  onClick,
  onExplanationExpanded,
  onExplanationCollapsed,
}: {
  pick: FormattedEntityRecommendation
  intent: RecommendationIntent
  compact: boolean
  compressionMode: boolean
  onClick?: () => void
  onExplanationExpanded?: () => void
  onExplanationCollapsed?: () => void
}) {
  const isPrimary = pick.displayRole === 'primary'
  const iconSize = compact ? 28 : 32

  return (
    <li
      style={{
        ...guideCardBaseStyle,
        padding: compact ? '8px' : '10px',
        listStyle: 'none',
      }}
      onMouseEnter={onClick ? (e) => setGuideCardHover(e.currentTarget, true) : undefined}
      onMouseLeave={onClick ? (e) => setGuideCardHover(e.currentTarget, false) : undefined}
    >
      <button
        type="button"
        onClick={onClick}
        style={{
          display: 'flex',
          width: '100%',
          alignItems: 'flex-start',
          gap: '8px',
          textAlign: 'left',
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: onClick ? 'pointer' : 'default',
          color: 'inherit',
        }}
      >
        <GameIcon
          src={pick.iconUrl ?? augmentIconUrl(pick.name)}
          fallbackSrc={augmentIconUrl(pick.name)}
          width={iconSize}
          height={iconSize}
          style={{ ...guideIconFrameStyle, width: iconSize, height: iconSize }}
        />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {isPrimary ? (
              <span style={guideAccentPillStyle(compact ? '7px' : '8px')}>Pick</span>
            ) : null}
            <span
              style={{
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontSize: compact ? '10px' : '11px',
                fontWeight: 600,
                color: 'white',
              }}
            >
              {pick.name}
            </span>
            <span
              style={{
                flexShrink: 0,
                fontSize: compact ? '8px' : '9px',
                color: GUIDE_COLORS.inactive,
              }}
            >
              {Math.round(pick.confidence * 100)}%
            </span>
          </div>
          {pick.hasExplanation ? (
            <RecommendationExplanation
              summaryLines={pick.summaryLines}
              topReasons={pick.topReasons}
              confidence={isPrimary && !compressionMode ? pick.confidence : undefined}
              intent={intent}
              compact={compact}
              compressionMode={compressionMode}
              displayRole={pick.displayRole}
              className="mt-1.5 border-0 bg-transparent p-0 pointer-events-auto"
              onExplanationExpanded={onExplanationExpanded}
              onExplanationCollapsed={onExplanationCollapsed}
            />
          ) : (
            <p style={{ marginTop: '4px', fontSize: '9px', color: GUIDE_COLORS.inactive }}>
              Meta-ranked for {intent}
            </p>
          )}
        </div>
      </button>
    </li>
  )
}

export function AugmentRecommendationsPanel({
  intent,
  blendedIntent = null,
  onIntentChange,
  showIntentPicker = false,
  compact = false,
  compressionMode = false,
  gameState = null,
  surface = 'guide',
  limit = 5,
  className,
  onRecommendationClicked,
  onRecommendationIgnored,
}: AugmentRecommendationsPanelProps) {
  const effectiveBlend = blendedIntent
  const queryIntent = effectiveBlend?.primary ?? intent
  const { formatted, hasExplanation } = useIntentAugmentRecommendations(queryIntent, {
    limit,
    minConfidence: 0.3,
    compressionMode: compressionMode || compact,
    gameState,
    blendedIntent: effectiveBlend,
  })

  const visible = formatted.map((f) => ({
    canonicalId: f.canonicalId,
    confidence: f.confidence,
  }))
  const feedback = useRecommendationDecisionFeedback({
    surface,
    intent: queryIntent,
    visible,
    enabled: formatted.length > 0,
  })

  if (formatted.length === 0) return null

  const primaryAction = formatted[0]?.actionLine
  const effectiveCompression = compressionMode || compact
  const intentBadge = effectiveBlend?.label ?? intent

  return (
    <section
      className={className}
      style={{
        ...guideCardBaseStyle,
        padding: compact ? '10px' : '12px',
      }}
      aria-label="Augment recommendations"
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '8px',
        }}
      >
        <Sparkles
          style={{ width: 14, height: 14, flexShrink: 0, color: 'var(--color-ally-accent)' }}
          aria-hidden
        />
        <h3 style={{ ...guideSectionLabelStyle, marginBottom: 0 }}>Recommended augments</h3>
        <span style={guideAccentPillStyle()}>{intentBadge}</span>
      </div>

      {showIntentPicker && onIntentChange ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
          {RECOMMENDATION_INTENTS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onIntentChange(id)}
              style={guideFilterButtonStyle(intent === id)}
            >
              {id}
            </button>
          ))}
        </div>
      ) : null}

      {hasExplanation && primaryAction && !effectiveCompression ? (
        <p
          style={{
            marginBottom: '8px',
            fontSize: '10px',
            fontWeight: 500,
            lineHeight: 1.35,
            color: 'white',
          }}
        >
          {primaryAction}
        </p>
      ) : null}

      <ul
        className={clsx(compact && 'space-y-1')}
        style={{
          margin: 0,
          padding: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? '6px' : '8px',
        }}
      >
        {formatted.map((pick) => (
          <AugmentPickRow
            key={pick.canonicalId}
            pick={pick}
            intent={queryIntent}
            compact={compact}
            compressionMode={effectiveCompression}
            onClick={() => {
              feedback.onRecommendationClicked(pick.canonicalId)
              onRecommendationClicked?.(pick.canonicalId)
            }}
            onExplanationExpanded={() => feedback.onExplanationExpanded(pick.canonicalId)}
            onExplanationCollapsed={() => feedback.onExplanationCollapsed(pick.canonicalId)}
          />
        ))}
      </ul>
    </section>
  )
}
