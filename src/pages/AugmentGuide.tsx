import { useMemo, useState, useEffect } from 'react'
import { AugmentRecommendationsPanel } from '@/components/AugmentRecommendationsPanel'
import { GameIcon } from '@/components/GameIcon'
import { augmentIconUrl } from '@/utils/augmentDisplay'
import { SearchInputWithSuggestions } from '@/components/SearchInputWithSuggestions'
import { useTypewriterPlaceholder } from '@/hooks/useTypewriterPlaceholder'
import { useTFTData } from '@/hooks/useTFTData'
import { useGameDataAugments } from '@/hooks/useGameDataAugments'
import type { GuideAugment } from '@/lib/augmentProjections'
import { TFTStaticDataBanner } from '@/components/TFTStaticDataBanner'
import { GuideFilterGroup } from '@/components/GuideFilterGroup'
import { GuideLayout } from '@/components/GuideLayout'
import { FilterPill } from '@/components/FilterPill'
import type { RecommendationIntent } from '@/types/recommendationIntent'
import { recordRecommendationEvaluation } from '@/engine/recommendations/evaluation'
import {
  GUIDE_AUGMENT_TIER_COLORS,
  GUIDE_COLORS as C,
  GUIDE_DETAIL_KEYFRAMES,
  guideCardBaseStyle,
  guideContentStyle,
  guideElevatedPanelStyle,
  guideSearchInputStyle,
  setGuideCardHover,
} from '@/lib/guideTokens'
import { unitMatchKey } from '@/utils/unitDisplay'

type Augment = GuideAugment

const AUGMENTS_PLACEHOLDER_FALLBACK = ['Gold', 'Silver', 'Combat']

function findAugmentGuideEntry(augments: readonly Augment[], raw: string): Augment | null {
  const needle = unitMatchKey(raw.trim())
  if (!needle) return null
  return augments.find(
    (aug) =>
      unitMatchKey(aug.name) === needle
      || unitMatchKey(aug.apiName) === needle
      || unitMatchKey(aug.canonicalId) === needle,
  ) ?? null
}

interface AugmentGuideProps {
  query: string
  setQuery: (value: string) => void
  tierFilter: string
  setTierFilter: (value: string) => void
  tagFilter: string
  setTagFilter: (value: string) => void
  onAugmentSelect: (augmentId: string) => void
  /** Open detail view for this augment (e.g. deep link from Match History). */
  initialAugment?: string | null
  onInitialAugmentApplied?: () => void
  crossNavBackLabel?: string | null
  onCrossNavBack?: () => void
}

export function AugmentGuide({
  query,
  setQuery,
  tierFilter,
  setTierFilter,
  tagFilter,
  setTagFilter,
  onAugmentSelect,
  initialAugment = null,
  onInitialAugmentApplied,
  crossNavBackLabel = null,
  onCrossNavBack,
}: AugmentGuideProps) {
  const tft = useTFTData()
  const augments = useGameDataAugments()
  const [selectedAugment, setSelectedAugment] = useState<Augment | null>(null)
  const [recoIntent, setRecoIntent] = useState<RecommendationIntent>('stabilization')

  useEffect(() => {
    if (!initialAugment?.trim()) return
    const hit = findAugmentGuideEntry(augments, initialAugment.trim())
    if (hit) setSelectedAugment(hit)
    onInitialAugmentApplied?.()
  }, [initialAugment, augments, onInitialAugmentApplied])

  const placeholderWords = useMemo(
    () => augments.slice(0, 10).map((a) => a.name),
    [augments],
  )

  const { placeholderAnimated: augmentsSearchPlaceholder } = useTypewriterPlaceholder(
    placeholderWords.length > 0 ? placeholderWords : AUGMENTS_PLACEHOLDER_FALLBACK,
    query.length > 0,
  )

  const filtered = useMemo(() => {
    let list = query
      ? augments.filter(
          (a) =>
            a.name.toLowerCase().includes(query.toLowerCase()) ||
            a.apiName.toLowerCase().includes(query.toLowerCase()) ||
            a.description.toLowerCase().includes(query.toLowerCase()) ||
            a.tags.some((t) => t.toLowerCase().includes(query.toLowerCase())),
        )
      : [...augments]

    if (tierFilter !== 'all') {
      list = list.filter((a) => a.tier === tierFilter)
    }

    if (tagFilter !== 'all') {
      list = list.filter((a) => a.tags.includes(tagFilter))
    }

    const tierOrder = { prismatic: 0, gold: 1, silver: 2 }
    return list.sort((a, b) => tierOrder[a.tier] - tierOrder[b.tier] || a.name.localeCompare(b.name))
  }, [query, tierFilter, tagFilter, augments])

  const handleAugmentClick = (augment: Augment) => {
    recordRecommendationEvaluation({
      type: 'guide_augment_opened',
      canonicalId: augment.canonicalId,
      intent: recoIntent,
      surface: 'guide',
    })
    setSelectedAugment(augment)
  }

  const handleRecoIntentChange = (next: RecommendationIntent) => {
    recordRecommendationEvaluation({
      type: 'guide_intent_changed',
      intent: next,
      surface: 'guide',
    })
    setRecoIntent(next)
  }

  const handleBack = () => {
    if (crossNavBackLabel && onCrossNavBack) {
      onCrossNavBack()
      return
    }
    setSelectedAugment(null)
  }

  const detailBackLabel = crossNavBackLabel ?? 'Augments'

  if (selectedAugment) {
    return <AugmentDetail augment={selectedAugment} backLabel={detailBackLabel} onBack={handleBack} />
  }

  return (
    <GuideLayout extraKeyframes={GUIDE_DETAIL_KEYFRAMES} sidebar={
      <>
        <SearchInputWithSuggestions
          value={query}
          onChange={setQuery}
          placeholder={augmentsSearchPlaceholder || 'Search augments…'}
          kinds={['augment']}
          wrapperClassName="w-full mb-6"
          listZIndex={80}
          inputClassName="w-full focus-visible:ring-2 focus-visible:ring-ally-accent/40"
          inputStyle={guideSearchInputStyle}
        />
        <GuideFilterGroup label="Tier">
          {(['all', 'prismatic', 'gold', 'silver'] as const).map((tier) => (
            <FilterPill key={tier} selected={tierFilter === tier} onClick={() => setTierFilter(tier)}>
              {tier.charAt(0).toUpperCase() + tier.slice(1)}
            </FilterPill>
          ))}
        </GuideFilterGroup>
        <GuideFilterGroup label="Tag">
          {(['all', 'trait', 'economy', 'offense', 'defense', 'AP', 'mana', 'sustain', 'utility', 'crit', 'mobility', 'range', 'support'] as const).map((tag) => (
            <FilterPill key={tag} selected={tagFilter === tag} onClick={() => setTagFilter(tag)}>
              {tag}
            </FilterPill>
          ))}
        </GuideFilterGroup>
      </>
    }>
      <TFTStaticDataBanner meta={tft.meta} count={filtered.length} label="augments" />
      <AugmentRecommendationsPanel
        intent={recoIntent}
        onIntentChange={handleRecoIntentChange}
        showIntentPicker
        surface="guide"
        limit={5}
        className="mb-4"
      />
      <div className="grid grid-cols-2 gap-3">
        {filtered.map((augment, index) => (
          <AugmentCard
            key={augment.id}
            augment={augment}
            index={index}
            onClick={() => handleAugmentClick(augment)}
          />
        ))}
      </div>
    </GuideLayout>
  )
}

function AugmentCard({ augment, index, onClick }: { augment: Augment; index: number; onClick: () => void }) {
  const tierColors = GUIDE_AUGMENT_TIER_COLORS[augment.tier] ?? GUIDE_AUGMENT_TIER_COLORS.silver
  const prismaticGlow = augment.tier === 'prismatic' ? tierColors.glow : 'none'

  return (
    <div
      className="relative overflow-hidden cursor-pointer"
      style={{
        ...guideCardBaseStyle,
        padding: '12px',
        animation: `cardEnter 0.4s cubic-bezier(0.25, 1, 0.5, 1) ${index * 40}ms both`,
        boxShadow: prismaticGlow,
      }}
      onClick={onClick}
      onMouseEnter={(e) => {
        setGuideCardHover(e.currentTarget, true)
        if (prismaticGlow !== 'none') e.currentTarget.style.boxShadow = prismaticGlow
      }}
      onMouseLeave={(e) => {
        setGuideCardHover(e.currentTarget, false)
        e.currentTarget.style.boxShadow = prismaticGlow
      }}
    >
      {/* Left Border Accent */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '3px',
          background: tierColors.accent,
        }}
      />

      {/* Tier Badge */}
      <div
        className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold"
        style={{
          color: tierColors.text,
          background: tierColors.bg,
          border: `1px solid ${tierColors.border}`,
        }}
      >
        {augment.tier.charAt(0).toUpperCase() + augment.tier.slice(1)}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, paddingLeft: 8 }}>
        <GameIcon
          src={augment.iconUrl}
          fallbackSrc={augmentIconUrl(augment.name)}
          width={36}
          height={36}
          style={{ borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
        />
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'white' }}>{augment.name}</div>
      </div>

      {/* Description */}
      <div style={{ fontSize: '11px', color: 'var(--color-ally-inactive)', lineHeight: '1.4', marginBottom: '8px', paddingLeft: '8px' }}>
        {augment.description}
      </div>

      {/* Stats Row */}
      <div
        className="flex gap-4"
        style={{
          paddingLeft: '8px',
          paddingTop: '8px',
          borderTop: '1px solid var(--color-ally-border)',
        }}
      >
        <div>
          <div
            className="text-sm font-bold"
            style={{
              color: augment.winRate > 52 ? '#22c55e' : augment.winRate < 50 ? '#ef4444' : '#fbbf24',
            }}
          >
            {augment.winRate}%
          </div>
          <div className="text-gray-400 text-[10px]">WIN</div>
        </div>
        <div>
          <div className="text-white text-sm font-bold">{augment.pickRate}%</div>
          <div className="text-gray-400 text-[10px]">PICK</div>
        </div>
        <div>
          <div className="text-white text-sm font-bold">#{augment.avgPlacement}</div>
          <div className="text-gray-400 text-[10px]">AVG</div>
        </div>
      </div>
    </div>
  )
}

function AugmentDetail({ augment, backLabel, onBack }: { augment: Augment; backLabel: string; onBack: () => void }) {
  const tierColors = GUIDE_AUGMENT_TIER_COLORS[augment.tier] ?? GUIDE_AUGMENT_TIER_COLORS.silver

  return (
    <div className="h-full overflow-y-auto" style={{
      ...guideContentStyle,
      animation: 'detailEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
    }}>
      {/* Back Button */}
      <button
        onClick={onBack}
        style={{
          marginBottom: '16px',
          padding: '6px 12px',
          fontSize: '13px',
          fontWeight: 500,
          borderRadius: '6px',
          background: 'transparent',
          border: '1px solid transparent',
          color: 'var(--color-ally-inactive)',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--color-ally-accent)'
          e.currentTarget.style.borderColor = 'var(--color-ally-accent)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = '#555'
          e.currentTarget.style.borderColor = 'transparent'
        }}
      >
        ← {backLabel}
      </button>

      {/* Augment Name + Tier */}
      <div className="flex items-center gap-4 mb-8" style={{ animation: 'statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.1s both' }}>
        <div
          style={{
            width: '3px',
            height: '32px',
            background: tierColors.accent,
            borderRadius: '2px',
          }}
        />
        <GameIcon
          src={augment.iconUrl}
          fallbackSrc={augmentIconUrl(augment.name)}
          width={44}
          height={44}
          style={{ borderRadius: 8, objectFit: 'cover', border: '1px solid var(--color-ally-border)' }}
        />
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'white' }}>{augment.name}</h2>
        <div
          style={{
            padding: '6px 12px',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: 600,
            color: tierColors.text,
            background: tierColors.bg,
            border: `1px solid ${tierColors.border}`,
          }}
        >
          {augment.tier.charAt(0).toUpperCase() + augment.tier.slice(1)}
        </div>
      </div>

      {/* Description */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
          Description
        </div>
        <div style={guideElevatedPanelStyle}>
          <div style={{ fontSize: '13px', color: '#ccc' }}>{augment.description}</div>
        </div>
      </div>

      {/* Effect */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
          Effect
        </div>
        <div style={{ padding: '16px', borderRadius: '8px', background: '#111827', border: '1px solid #16162a' }}>
          <div style={{ fontSize: '13px', color: '#ccc' }}>{augment.effect}</div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: 'Win Rate', value: `${augment.winRate}%`, color: augment.winRate > 52 ? '#22c55e' : augment.winRate < 50 ? '#ef4444' : '#fbbf24' },
          { label: 'Pick Rate', value: `${augment.pickRate}%`, color: C.text },
          { label: 'Avg Placement', value: `#${augment.avgPlacement}`, color: C.text },
        ].map((stat, i) => (
          <div
            key={stat.label}
            style={{
              padding: '12px',
              borderRadius: '8px',
              background: '#111827',
              border: '1px solid #16162a',
              animation: `statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) ${0.15 + i * 0.1}s both`,
            }}
          >
            <div style={{ fontSize: '11px', color: 'var(--color-ally-inactive)', marginBottom: '4px' }}>{stat.label}</div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: stat.color }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Best Comps */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
          Best Comps
        </div>
        <div className="flex flex-wrap gap-2">
          {augment.bestComps.map((comp, i) => (
            <span
              key={comp}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 500,
                background: 'var(--color-ally-accent)10',
                border: '1px solid var(--color-ally-accent)30',
                color: 'var(--color-ally-accent)',
                animation: `pillEnter 0.2s cubic-bezier(0.25, 1, 0.5, 1) ${i * 50}ms both`,
              }}
            >
              {comp}
            </span>
          ))}
        </div>
      </div>

      {/* Synergies */}
      {augment.synergies.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
            Synergies
          </div>
          <div className="flex flex-wrap gap-2">
            {augment.synergies.map((synergy, i) => (
              <span
                key={synergy}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 500,
                  background: 'rgba(74, 222, 128, 0.1)',
                  border: '1px solid rgba(74, 222, 128, 0.2)',
                  color: '#4ade80',
                  animation: `pillEnter 0.2s cubic-bezier(0.25, 1, 0.5, 1) ${i * 50}ms both`,
                }}
              >
                {synergy}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Counters */}
      {augment.counters.length > 0 && (
        <div>
          <div style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
            Counters
          </div>
          <div className="flex flex-wrap gap-2">
            {augment.counters.map((counter, i) => (
              <span
                key={counter}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 500,
                  background: 'rgba(248, 113, 113, 0.1)',
                  border: '1px solid rgba(248, 113, 113, 0.2)',
                  color: '#f87171',
                  animation: `pillEnter 0.2s cubic-bezier(0.25, 1, 0.5, 1) ${i * 50}ms both`,
                }}
              >
                {counter}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
