import { useMemo, useState, useEffect } from 'react'
import { GameIcon } from '@/components/GameIcon'
import { resolveUnitIconUrl } from '@/utils/resolveUnitIcon'
import { SearchInputWithSuggestions } from '@/components/SearchInputWithSuggestions'
import { useTypewriterPlaceholder } from '@/hooks/useTypewriterPlaceholder'
import { useTFTData } from '@/hooks/useTFTData'
import { buildUnitGuideEntries, type UnitGuideEntry } from '@/lib/tftStaticMappers'
import { normalizeChampionId } from '@/shared/gameEngine'
import { resolveCanonicalUnitName, unitMatchKey } from '@/utils/unitDisplay'
import { TFTStaticDataBanner } from '@/components/TFTStaticDataBanner'
import { GuideFilterGroup } from '@/components/GuideFilterGroup'
import { GuideLayout } from '@/components/GuideLayout'
import { FilterPill } from '@/components/FilterPill'
import {
  GUIDE_COLORS as C,
  GUIDE_DETAIL_KEYFRAMES,
  GUIDE_TIER_COLORS as TIER_COLORS,
  guideCardBaseStyle,
  guideContentStyle,
  guideSearchInputStyle,
  guideTierPillStyle,
  setGuideCardHover,
} from '@/lib/guideTokens'

const COST_COLORS: Record<number, string> = {
  1: '#9aa4af',
  2: '#34d399',
  3: '#60a5fa',
  4: '#c084fc',
  5: '#f59e0b',
}

interface UnitGuideProps {
  query: string
  setQuery: (value: string) => void
  costFilter: number | 'all'
  setCostFilter: (value: number | 'all') => void
  tierFilter: string
  setTierFilter: (value: string) => void
  onUnitSelect: (unitId: string) => void
  initialUnit?: string | null
  onInitialUnitApplied?: () => void
  crossNavBackLabel?: string | null
  onCrossNavBack?: () => void
}

function findUnitGuideEntry(units: UnitGuideEntry[], raw: string): UnitGuideEntry | null {
  const candidates = [raw, resolveCanonicalUnitName(raw), normalizeChampionId(raw)]
  for (const candidate of candidates) {
    const key = unitMatchKey(candidate)
    const hit = units.find(
      (u) =>
        unitMatchKey(u.name) === key
        || unitMatchKey(u.id) === key
        || unitMatchKey(u.apiName) === key
        || unitMatchKey(normalizeChampionId(u.apiName)) === key,
    )
    if (hit) return hit
  }
  return null
}

const UNIT_GUIDE_PLACEHOLDER_WORDS = ['Ahri', 'Jinx', 'Aatrox', 'Samira', 'Jhin', 'Fiora', "Kai'Sa"]

export function UnitGuide({
  query,
  setQuery,
  costFilter,
  setCostFilter,
  tierFilter,
  setTierFilter,
  onUnitSelect,
  initialUnit,
  onInitialUnitApplied,
  crossNavBackLabel = null,
  onCrossNavBack,
}: UnitGuideProps) {
  const tft = useTFTData()
  const units = useMemo(() => buildUnitGuideEntries(tft), [tft])
  const [selectedUnit, setSelectedUnit] = useState<UnitGuideEntry | null>(null)

  useEffect(() => {
    if (!initialUnit?.trim()) return
    const unit = findUnitGuideEntry(units, initialUnit.trim())
    if (unit) setSelectedUnit(unit)
    onInitialUnitApplied?.()
  }, [initialUnit, units, onInitialUnitApplied])

  const { placeholderAnimated: unitsSearchPlaceholder } = useTypewriterPlaceholder(
    UNIT_GUIDE_PLACEHOLDER_WORDS,
    query.length > 0,
  )

  const filtered = useMemo(() => {
    let list = query
      ? units.filter(
          (u) =>
            u.name.toLowerCase().includes(query.toLowerCase()) ||
            u.apiName.toLowerCase().includes(query.toLowerCase()) ||
            u.traits.some((t) => t.toLowerCase().includes(query.toLowerCase())),
        )
      : units
    if (costFilter !== 'all') list = list.filter((u) => u.cost === costFilter)
    if (tierFilter !== 'all') list = list.filter((u) => u.tier === tierFilter)
    return list.sort((a, b) => b.cost - a.cost)
  }, [query, costFilter, tierFilter, units])

  const handleUnitClick = (unit: UnitGuideEntry) => {
    setSelectedUnit(unit)
  }

  const handleBack = () => {
    if (crossNavBackLabel && onCrossNavBack) {
      onCrossNavBack()
      return
    }
    setSelectedUnit(null)
  }

  const detailBackLabel = crossNavBackLabel ?? 'Units'

  if (selectedUnit) {
    return <UnitDetail unit={selectedUnit} backLabel={detailBackLabel} onBack={handleBack} />
  }

  return (
    <GuideLayout
      extraKeyframes={GUIDE_DETAIL_KEYFRAMES}
      sidebar={
        <>
          <SearchInputWithSuggestions
            value={query}
            onChange={setQuery}
            placeholder={unitsSearchPlaceholder || 'Search units…'}
            kinds={['unit']}
            wrapperClassName="w-full mb-6"
            listZIndex={80}
            inputClassName="w-full focus-visible:ring-2 focus-visible:ring-ally-accent/40"
            inputStyle={guideSearchInputStyle}
          />
          <GuideFilterGroup label="Cost">
            {(['all', 1, 2, 3, 4, 5] as const).map((cost) => (
              <FilterPill
                key={String(cost)}
                selected={costFilter === cost}
                onClick={() => setCostFilter(cost)}
              >
                {cost === 'all' ? 'All' : cost}
              </FilterPill>
            ))}
          </GuideFilterGroup>
          <GuideFilterGroup label="Tier">
            {(['all', 'S', 'A', 'B', 'C'] as const).map((tier) => (
              <FilterPill
                key={tier}
                selected={tierFilter === tier}
                onClick={() => setTierFilter(tier)}
              >
                {tier}
              </FilterPill>
            ))}
          </GuideFilterGroup>
        </>
      }
    >
      <TFTStaticDataBanner meta={tft.meta} count={filtered.length} label="units" />
      <div className="grid grid-cols-4 gap-2">
        {filtered.map((unit, index) => (
          <UnitCard
            key={unit.id}
            unit={unit}
            index={index}
            onClick={() => handleUnitClick(unit)}
          />
        ))}
      </div>
    </GuideLayout>
  )
}

function UnitCard({ unit, index, onClick }: { unit: UnitGuideEntry; index: number; onClick: () => void }) {
  return (
    <div
      className="relative overflow-hidden cursor-pointer"
      style={{
        ...guideCardBaseStyle,
        padding: '0',
        animation: `cardEnter 0.4s cubic-bezier(0.25, 1, 0.5, 1) ${index * 40}ms both`,
      }}
      onClick={onClick}
      onMouseEnter={(e) => setGuideCardHover(e.currentTarget, true)}
      onMouseLeave={(e) => setGuideCardHover(e.currentTarget, false)}
    >
      {/* Unit Icon */}
      <div
        style={{
          width: '100%',
          height: '120px',
          borderRadius: '10px 10px 0 0',
          overflow: 'hidden',
          background: '#111827',
        }}
      >
        <GameIcon
          src={resolveUnitIconUrl({ name: unit.name, apiName: unit.apiName, iconUrl: unit.iconUrl, id: unit.id })}
          alt={unit.name}
          width={120}
          height={120}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
        />
      </div>

      {/* Content */}
      <div style={{ padding: '6px' }}>
        {/* Unit Name */}
        <div style={{ fontSize: '11px', fontWeight: 600, color: 'white', marginBottom: '4px' }}>
          {unit.name}
        </div>

        {/* Cost Dot + Traits */}
        <div className="flex items-center gap-2 mb-2">
          <div
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: COST_COLORS[unit.cost],
            }}
          />
          <div style={{ fontSize: '9px', color: 'var(--color-ally-inactive)' }}>{unit.traits.slice(0, 2).join(' / ')}</div>
        </div>

        {/* Tier Pill */}
        <div style={guideTierPillStyle(unit.tier)}>
          {unit.tier}
        </div>
      </div>
    </div>
  )
}

function UnitDetail({ unit, backLabel, onBack }: { unit: UnitGuideEntry; backLabel: string; onBack: () => void }) {
  const tierColors = TIER_COLORS[unit.tier] ?? TIER_COLORS.C

  return (
    <div
      className="custom-scrollbar h-full overflow-y-auto"
      style={{
        ...guideContentStyle,
        animation: 'detailEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
      }}
    >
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
          e.currentTarget.style.color = C.accent
          e.currentTarget.style.borderColor = C.accent
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = '#555'
          e.currentTarget.style.borderColor = 'transparent'
        }}
      >
        ← {backLabel}
      </button>

      {/* Hero Section */}
      <div className="flex gap-6 mb-8" style={{ animation: 'statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.1s both' }}>
        <div
          style={{
            width: '120px',
            height: '120px',
            borderRadius: '10px',
            overflow: 'hidden',
            flexShrink: 0,
            background: 'var(--color-ally-elevated)',
            border: '1px solid var(--color-ally-border)',
          }}
        >
          <GameIcon
            src={resolveUnitIconUrl({ name: unit.name, apiName: unit.apiName, iconUrl: unit.iconUrl, id: unit.id })}
            alt={unit.name}
            width={120}
            height={120}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '8px' }}>{unit.name}</h2>
          <div className="flex items-center gap-3 mb-2">
            <div
              style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: 600,
                background: COST_COLORS[unit.cost],
                color: '#fff',
              }}
            >
              Cost {unit.cost}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--color-ally-inactive)' }}>{unit.traits.join(' / ')}</div>
          </div>
          <div
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              color: tierColors.text,
              background: tierColors.bg,
              border: `1px solid ${tierColors.border}`,
            }}
          >
            {unit.tier} Tier
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: 'HP', value: String(unit.stats.hp) },
          { label: 'AD', value: String(unit.stats.ad) },
          { label: 'AP', value: String(unit.stats.ap) },
          { label: 'AS', value: String(unit.stats.atkSpeed) },
          { label: 'Armor', value: String(unit.stats.armor) },
          { label: 'MR', value: String(unit.stats.mr) },
        ].map((stat, i) => (
          <div
            key={stat.label}
            style={{
              padding: '12px',
              borderRadius: '8px',
              background: '#111827',
              border: '1px solid #16162a',
              animation: `statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) ${0.15 + i * 0.05}s both`,
            }}
          >
            <div style={{ fontSize: '11px', color: 'var(--color-ally-inactive)', marginBottom: '4px' }}>{stat.label}</div>
            <div style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Ability Section */}
      <div style={{ marginBottom: '32px', animation: 'statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.35s both' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
          Ability
        </div>
        <div style={{ padding: '16px', borderRadius: '8px', background: 'var(--color-ally-elevated)', border: '1px solid var(--color-ally-border)' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-ally-accent)', marginBottom: '8px' }}>
            {unit.ability.name}
          </div>
          <div style={{ fontSize: '13px', color: '#ccc', marginBottom: '8px', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{unit.ability.description}</div>
          <div style={{ fontSize: '11px', color: 'var(--color-ally-inactive)' }}>{unit.ability.damage ? `Scaling: ${unit.ability.damage}` : ''}</div>
        </div>
      </div>

      {/* Best Items */}
      <div style={{ marginBottom: '32px', animation: 'statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.4s both' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
          Best Items
        </div>
        <div className="flex flex-wrap gap-2">
          {(unit.bestItems.length > 0 ? unit.bestItems : ['—']).map((item, i) => (
            <span
              key={item}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 500,
                background: 'rgba(251, 191, 36, 0.1)',
                border: '1px solid rgba(251, 191, 36, 0.3)',
                color: '#fbbf24',
                animation: `pillEnter 0.2s cubic-bezier(0.25, 1, 0.5, 1) ${i * 50}ms both`,
              }}
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Best Comps */}
      <div style={{ animation: 'statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.45s both' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-ally-label)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '8px' }}>
          Best Comps
        </div>
        <div className="flex flex-wrap gap-2">
          {(unit.bestComps.length > 0 ? unit.bestComps : ['—']).map((comp, i) => (
            <span
              key={comp}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 500,
                background: C.accentDim,
                border: `1px solid ${C.accent}`,
                color: C.accent,
                animation: `pillEnter 0.2s cubic-bezier(0.25, 1, 0.5, 1) ${i * 50}ms both`,
              }}
            >
              {comp}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
