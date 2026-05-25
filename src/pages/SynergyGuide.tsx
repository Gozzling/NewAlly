import { useMemo, useState, useEffect } from 'react'
import { unitIconUrl } from '@/utils/unitDisplay'
import { GameIcon } from '@/components/GameIcon'
import { useTFTData } from '@/hooks/useTFTData'
import { buildTraitGuideEntries, type TraitGuideEntry } from '@/lib/tftStaticMappers'
import { TFTStaticDataBanner } from '@/components/TFTStaticDataBanner'
import { GuideFilterGroup } from '@/components/GuideFilterGroup'
import { GuideLayout } from '@/components/GuideLayout'
import { FilterPill } from '@/components/FilterPill'
import { Shield, Swords, Zap, Hexagon } from 'lucide-react'
import { SearchInputWithSuggestions } from '@/components/SearchInputWithSuggestions'
import { useTypewriterPlaceholder } from '@/hooks/useTypewriterPlaceholder'
import {
  GUIDE_DETAIL_KEYFRAMES,
  guideAccentPillStyle,
  guideCardBaseStyle,
  guideContentStyle,
  guideSearchInputStyle,
  guideSectionLabelStyle,
  setGuideCardHover,
} from '@/lib/guideTokens'
import { unitMatchKey } from '@/utils/unitDisplay'

const TYPE_COLORS: Record<string, { text: string; bg: string; border: string; icon: React.ReactNode }> = {
  offense: { text: '#f87171', bg: 'rgba(248, 113, 113, 0.1)', border: 'rgba(248, 113, 113, 0.2)', icon: <Swords style={{ width: '14px', height: '14px' }} /> },
  defense: { text: '#60a5fa', bg: 'rgba(96, 165, 250, 0.1)', border: 'rgba(96, 165, 250, 0.2)', icon: <Shield style={{ width: '14px', height: '14px' }} /> },
  utility: { text: '#4ade80', bg: 'rgba(74, 222, 128, 0.1)', border: 'rgba(74, 222, 128, 0.2)', icon: <Zap style={{ width: '14px', height: '14px' }} /> },
  hybrid: { text: '#c084fc', bg: 'rgba(192, 132, 252, 0.1)', border: 'rgba(192, 132, 252, 0.2)', icon: <Hexagon style={{ width: '14px', height: '14px' }} /> },
}

interface SynergyGuideProps {
  query: string
  setQuery: (value: string) => void
  typeFilter: string
  setTypeFilter: (value: string) => void
  onSynergySelect: (synergyId: string) => void
  /** Open detail view for this trait (e.g. deep link from Match History). */
  initialTrait?: string | null
  onInitialTraitApplied?: () => void
  crossNavBackLabel?: string | null
  onCrossNavBack?: () => void
}

const TRAIT_GUIDE_PLACEHOLDER_WORDS = ['Bastion', 'Rogue', 'Sniper', 'Brawler', 'Dark Star']

function findTraitGuideEntry(traits: readonly TraitGuideEntry[], raw: string): TraitGuideEntry | null {
  const needle = unitMatchKey(raw.trim())
  if (!needle) return null
  return traits.find(
    (trait) =>
      unitMatchKey(trait.name) === needle
      || unitMatchKey(trait.apiName) === needle
      || unitMatchKey(trait.id) === needle,
  ) ?? null
}

export function SynergyGuide({
  query,
  setQuery,
  typeFilter,
  setTypeFilter,
  onSynergySelect,
  initialTrait = null,
  onInitialTraitApplied,
  crossNavBackLabel = null,
  onCrossNavBack,
}: SynergyGuideProps) {
  const tft = useTFTData()
  const traits = useMemo(() => buildTraitGuideEntries(tft), [tft])
  const [selectedSynergy, setSelectedSynergy] = useState<TraitGuideEntry | null>(null)

  useEffect(() => {
    if (!initialTrait?.trim()) return
    const hit = findTraitGuideEntry(traits, initialTrait.trim())
    if (hit) setSelectedSynergy(hit)
    onInitialTraitApplied?.()
  }, [initialTrait, traits, onInitialTraitApplied])

  const { placeholderAnimated: traitsSearchPlaceholder } = useTypewriterPlaceholder(
    TRAIT_GUIDE_PLACEHOLDER_WORDS,
    query.length > 0,
  )

  const filtered = useMemo(() => {
    let list = query
      ? traits.filter(
          (s) =>
            s.name.toLowerCase().includes(query.toLowerCase()) ||
            s.apiName.toLowerCase().includes(query.toLowerCase()) ||
            s.bestUnits.some((u) => u.toLowerCase().includes(query.toLowerCase())),
        )
      : traits
    if (typeFilter !== 'all') list = list.filter((s) => s.type === typeFilter)
    return list
  }, [query, typeFilter, traits])

  const handleSynergyClick = (synergy: TraitGuideEntry) => {
    setSelectedSynergy(synergy)
  }

  const handleBack = () => {
    if (crossNavBackLabel && onCrossNavBack) {
      onCrossNavBack()
      return
    }
    setSelectedSynergy(null)
  }

  const detailBackLabel = crossNavBackLabel ?? 'Traits'

  if (selectedSynergy) {
    return <SynergyDetail synergy={selectedSynergy} backLabel={detailBackLabel} onBack={handleBack} />
  }

  return (
    <GuideLayout extraKeyframes={GUIDE_DETAIL_KEYFRAMES} sidebar={
      <>
        <SearchInputWithSuggestions
          value={query}
          onChange={setQuery}
          placeholder={traitsSearchPlaceholder || 'Search traits…'}
          kinds={['trait']}
          wrapperClassName="w-full mb-6"
          listZIndex={80}
          inputClassName="w-full focus-visible:ring-2 focus-visible:ring-ally-accent/40"
          inputStyle={guideSearchInputStyle}
        />
        <GuideFilterGroup label="Type">
          {(['all', 'offense', 'defense', 'utility', 'hybrid'] as const).map((type) => (
            <FilterPill key={type} selected={typeFilter === type} onClick={() => setTypeFilter(type)}>
              {type}
            </FilterPill>
          ))}
        </GuideFilterGroup>
      </>
    }>
      <TFTStaticDataBanner meta={tft.meta} count={filtered.length} label="traits" />
      <div className="grid grid-cols-2 gap-3">
        {filtered.map((synergy, index) => (
          <SynergyCard
            key={synergy.id}
            synergy={synergy}
            index={index}
            onClick={() => handleSynergyClick(synergy)}
          />
        ))}
      </div>
    </GuideLayout>
  )
}

function SynergyCard({ synergy, index, onClick }: { synergy: TraitGuideEntry; index: number; onClick: () => void }) {
  const typeColors = TYPE_COLORS[synergy.type] ?? TYPE_COLORS.hybrid

  return (
    <div
      className="relative overflow-hidden cursor-pointer"
      style={{
        ...guideCardBaseStyle,
        padding: '12px',
        animation: `cardEnter 0.4s cubic-bezier(0.25, 1, 0.5, 1) ${index * 40}ms both`,
      }}
      onClick={onClick}
      onMouseEnter={(e) => setGuideCardHover(e.currentTarget, true)}
      onMouseLeave={(e) => setGuideCardHover(e.currentTarget, false)}
    >
      {/* Trait Name + Type Badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 min-w-0">
          {synergy.iconUrl ? (
            <GameIcon
              src={synergy.iconUrl}
              width={28}
              height={28}
              style={{ borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
            />
          ) : null}
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'white' }}>{synergy.name}</div>
        </div>
        <div
          style={{
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '10px',
            fontWeight: 500,
            color: typeColors.text,
            background: typeColors.bg,
            border: `1px solid ${typeColors.border}`,
          }}
        >
          {synergy.type}
        </div>
      </div>

      {/* Threshold Pills */}
      <div className="flex gap-2 mb-3">
        {synergy.thresholds.map((t) => (
          <div
            key={t.count}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              background: 'var(--color-ally-card)',
              border: '1px solid var(--color-ally-border)',
              fontSize: '11px',
              color: 'var(--color-ally-accent)',
              fontWeight: 600,
            }}
          >
            {t.count}
          </div>
        ))}
      </div>

      {/* Description */}
      <div style={{ fontSize: '11px', color: 'var(--color-ally-inactive)', lineHeight: '1.4' }}>
        {synergy.description}
      </div>
    </div>
  )
}

function SynergyDetail({ synergy, backLabel, onBack }: { synergy: TraitGuideEntry; backLabel: string; onBack: () => void }) {
  const typeColors = TYPE_COLORS[synergy.type] ?? TYPE_COLORS.hybrid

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

      {/* Trait Name + Type */}
      <div className="flex items-center gap-4 mb-8" style={{ animation: 'statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.1s both' }}>
        {synergy.iconUrl ? (
          <GameIcon
            src={synergy.iconUrl}
            width={44}
            height={44}
            style={{ borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
          />
        ) : null}
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'white' }}>{synergy.name}</h2>
        <div
          style={{
            padding: '6px 12px',
            borderRadius: '6px',
            fontSize: '13px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: typeColors.text,
            background: typeColors.bg,
            border: `1px solid ${typeColors.border}`,
          }}
        >
          {typeColors.icon}
          {synergy.type}
        </div>
      </div>

      {/* Thresholds */}
      <div style={{ marginBottom: '32px' }}>
        <div style={guideSectionLabelStyle}>Thresholds</div>
        {synergy.thresholds.map((threshold, i) => (
          <div
            key={threshold.count}
            style={{
              ...guideCardBaseStyle,
              padding: '16px',
              marginBottom: '12px',
              animation: `thresholdCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) ${0.15 + i * 0.1}s both`,
            }}
          >
            <div className="flex items-center gap-3 mb-2">
              <div style={{ ...guideAccentPillStyle('13px'), padding: '4px 12px' }}>
                {threshold.count}
              </div>
              <div style={{ fontSize: '13px', color: '#ccc' }}>{threshold.effect}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Best Units */}
      <div style={{ marginBottom: '32px' }}>
        <div style={guideSectionLabelStyle}>Best Units</div>
        <div className="flex gap-4">
          {synergy.bestUnits.map((unit, i) => (
            <div
              key={unit}
              style={{ textAlign: 'center', animation: `pillEnter 0.2s cubic-bezier(0.25, 1, 0.5, 1) ${i * 50}ms both` }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  marginBottom: '4px',
                  margin: '0 auto',
                  background: 'var(--color-ally-card)',
                  border: '1px solid var(--color-ally-border)',
                }}
              >
                <img
                  src={unitIconUrl(unit)}
                  alt={unit}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.currentTarget.style.display = 'none' }}
                />
              </div>
              <div style={{ fontSize: '11px', color: 'var(--color-ally-inactive)' }}>{unit}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Best Comps */}
      <div style={{ marginBottom: '32px' }}>
        <div style={guideSectionLabelStyle}>Best Comps</div>
        <div className="flex flex-wrap gap-2">
          {['Divine Ascension', 'Arbiter Court', 'Space Groove'].map((comp, i) => (
            <span
              key={comp}
              style={{
                ...guideAccentPillStyle('13px'),
                padding: '6px 12px',
                animation: `pillEnter 0.2s cubic-bezier(0.25, 1, 0.5, 1) ${i * 50}ms both`,
              }}
            >
              {comp}
            </span>
          ))}
        </div>
      </div>

      {/* Counters */}
      <div>
        <div style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
          Counters
        </div>
        <div className="flex flex-wrap gap-2">
          {['Anti-Divine', 'Anti-Arbiter', 'Anti-Space'].map((counter, i) => (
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
    </div>
  )
}
