import { useMemo, useState, useEffect } from 'react'
import { unitIconUrl } from '@/utils/unitDisplay'
import { IconWithFallback } from '@/components/IconWithFallback'
import { itemIconSlug } from '@/utils/itemDisplay'
import { itemPortraitUrls } from '@/utils/iconResolver'
import { unitMatchKey } from '@/utils/unitDisplay'
import { normalizeItemId } from '@/shared/gameEngine'
import { SearchInputWithSuggestions } from '@/components/SearchInputWithSuggestions'
import { useTypewriterPlaceholder } from '@/hooks/useTypewriterPlaceholder'
import { useTFTData } from '@/hooks/useTFTData'
import { buildItemGuideEntries, type ItemGuideEntry } from '@/lib/tftStaticMappers'
import { TFTStaticDataBanner } from '@/components/TFTStaticDataBanner'
import { GuideFilterGroup } from '@/components/GuideFilterGroup'
import { GuideLayout } from '@/components/GuideLayout'
import { FilterPill } from '@/components/FilterPill'
import {
  GUIDE_DETAIL_KEYFRAMES,
  guideAccentPillStyle,
  guideCardBaseStyle,
  guideContentStyle,
  guideSearchInputStyle,
  guideSectionLabelStyle,
  guideTierPillStyle,
  setGuideCardHover,
} from '@/lib/guideTokens'

type ItemRecipe = ItemGuideEntry

interface ItemsGuideProps {
  query: string
  setQuery: (value: string) => void
  tagFilter: string
  setTagFilter: (value: string) => void
  tierFilter: string
  setTierFilter: (value: string) => void
  onItemSelect: (itemName: string) => void
  /** Open detail view for this item (e.g. deep link from Match History). */
  initialItem?: string | null
  onInitialItemApplied?: () => void
  /** When set, detail back returns to the prior page instead of the item list. */
  crossNavBackLabel?: string | null
  onCrossNavBack?: () => void
}

const ITEMS_GUIDE_PLACEHOLDER_WORDS = ['Rabadon', 'Blue Buff', 'Warmog', 'Infinity Edge']

function findItemGuideEntry(items: ItemGuideEntry[], raw: string): ItemGuideEntry | null {
  const candidates = [raw, normalizeItemId(raw), itemIconSlug(raw)]
  for (const candidate of candidates) {
    const key = unitMatchKey(candidate)
    const hit = items.find(
      (item) =>
        unitMatchKey(item.name) === key ||
        unitMatchKey(item.apiName) === key ||
        unitMatchKey(normalizeItemId(item.apiName)) === key,
    )
    if (hit) return hit
  }
  return null
}

export function ItemsGuide({
  query,
  setQuery,
  tagFilter,
  setTagFilter,
  tierFilter,
  setTierFilter,
  onItemSelect,
  initialItem = null,
  onInitialItemApplied,
  crossNavBackLabel = null,
  onCrossNavBack,
}: ItemsGuideProps) {
  const tft = useTFTData()
  const items = useMemo(() => buildItemGuideEntries(tft), [tft])
  const [selectedItem, setSelectedItem] = useState<ItemRecipe | null>(null)

  useEffect(() => {
    if (!initialItem?.trim()) return
    const hit = findItemGuideEntry(items, initialItem.trim())
    if (hit) setSelectedItem(hit)
    onInitialItemApplied?.()
  }, [initialItem, items, onInitialItemApplied])

  const placeholderWords = useMemo(() => items.slice(0, 12).map((i) => i.name), [items])

  const { placeholderAnimated: itemsSearchPlaceholder } = useTypewriterPlaceholder(
    placeholderWords.length > 0 ? placeholderWords : ITEMS_GUIDE_PLACEHOLDER_WORDS,
    query.length > 0,
  )

  const filtered = useMemo(() => {
    let list = query
      ? items.filter(
          (i) =>
            i.name.toLowerCase().includes(query.toLowerCase()) ||
            i.apiName.toLowerCase().includes(query.toLowerCase()) ||
            i.components.some((c) => c.toLowerCase().includes(query.toLowerCase())),
        )
      : [...items]
    if (tagFilter !== 'all') list = list.filter((i) => i.tags.includes(tagFilter) || i.category === tagFilter)
    if (tierFilter !== 'all') list = list.filter((i) => i.tier === tierFilter)

    const tierOrder = { S: 0, A: 1, B: 2, C: 3 }
    return list.sort((a, b) => a.name.localeCompare(b.name) || tierOrder[a.tier] - tierOrder[b.tier])
  }, [query, tagFilter, tierFilter, items])

  const handleItemClick = (item: ItemRecipe) => {
    setSelectedItem(item)
  }

  const handleBack = () => {
    if (crossNavBackLabel && onCrossNavBack) {
      onCrossNavBack()
      return
    }
    setSelectedItem(null)
  }

  const detailBackLabel = crossNavBackLabel ?? 'Items'

  if (selectedItem) {
    return <ItemDetail item={selectedItem} backLabel={detailBackLabel} onBack={handleBack} onItemSelect={onItemSelect} />
  }

  return (
    <GuideLayout extraKeyframes={GUIDE_DETAIL_KEYFRAMES} sidebar={
      <>
        <SearchInputWithSuggestions
          value={query}
          onChange={setQuery}
          placeholder={itemsSearchPlaceholder || 'Search items…'}
          kinds={['item']}
          wrapperClassName="w-full mb-6"
          listZIndex={80}
          inputClassName="w-full focus-visible:ring-2 focus-visible:ring-ally-accent/40"
          inputStyle={guideSearchInputStyle}
        />
        <GuideFilterGroup label="Tag">
          {(['all', 'component', 'finished', 'radiant', 'artifact', 'emblem', 'psionic', 'anima', 'offense', 'defense', 'AP', 'tank'] as const).map((tag) => (
            <FilterPill key={tag} selected={tagFilter === tag} onClick={() => setTagFilter(tag)}>
              {tag}
            </FilterPill>
          ))}
        </GuideFilterGroup>
        <GuideFilterGroup label="Tier">
          {(['all', 'S', 'A', 'B', 'C'] as const).map((tier) => (
            <FilterPill key={tier} selected={tierFilter === tier} onClick={() => setTierFilter(tier)}>
              {tier}
            </FilterPill>
          ))}
        </GuideFilterGroup>
      </>
    }>
      <TFTStaticDataBanner meta={tft.meta} count={filtered.length} label="items" />
      <div className="grid grid-cols-3 gap-3">
        {filtered.map((item, index) => (
          <ItemCard
            key={`${item.apiName}::${item.name}`}
            item={item}
            index={index}
            onClick={() => handleItemClick(item)}
          />
        ))}
      </div>
    </GuideLayout>
  )
}

function ItemCard({ item, index, onClick }: { item: ItemRecipe; index: number; onClick: () => void }) {
  return (
    <div
      className="relative overflow-hidden cursor-pointer bg-ally-card border border-ally-border rounded-card p-3 transition-all"
      style={{
        ...guideCardBaseStyle,
        padding: '12px',
        animation: `cardEnter 0.4s cubic-bezier(0.25, 1, 0.5, 1) ${index * 40}ms both`,
      }}
      onClick={onClick}
      onMouseEnter={(e) => setGuideCardHover(e.currentTarget, true)}
      onMouseLeave={(e) => setGuideCardHover(e.currentTarget, false)}
    >
      <div className="absolute top-2 right-2" style={guideTierPillStyle(item.tier)}>
        {item.tier}
      </div>

      <div className="flex items-start gap-3 mb-2">
        <IconWithFallback
          urls={itemPortraitUrls(item.name, item.iconUrl)}
          alt={item.name}
          size={40}
          style={{ borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
        />
        <div className="text-white text-sm font-bold">{item.name}</div>
      </div>

      {/* Components */}
      <div className="mb-2 text-[10px] text-ally-inactive">{item.components.join(' + ')}</div>

      <div className="line-clamp-2 text-xs text-ally-inactive" style={{ lineHeight: '1.4' }}>
        {item.effect}
      </div>

      {/* Best On */}
      <div className="flex gap-2">
        {item.bestOn.slice(0, 3).map((unit) => (
          <div
            key={unit}
            style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'2px'}}
          >
            <img
              src={unitIconUrl(unit)}
              alt={unit}
              title={unit}
              style={{width:'28px',height:'28px',borderRadius:'4px',objectFit:'cover'}}
              onError={(e) => { e.currentTarget.parentElement!.style.display='none' }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

function ItemDetail({ item, backLabel, onBack, onItemSelect }: { item: ItemRecipe; backLabel: string; onBack: () => void; onItemSelect: (unitName: string) => void }) {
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

      {/* Item Name + Tier */}
      <div className="flex items-center gap-4 mb-8" style={{ animation: 'statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.1s both' }}>
        <IconWithFallback
          urls={itemPortraitUrls(item.name, item.iconUrl)}
          alt={item.name}
          size={48}
          style={{ borderRadius: 8, objectFit: 'cover', border: '1px solid var(--color-ally-border)' }}
        />
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'white' }}>{item.name}</h2>
        <div style={{ ...guideTierPillStyle(item.tier), fontSize: '13px', padding: '6px 12px' }}>
          {item.tier} Tier
        </div>
      </div>

      {/* Components */}
      <div style={{ marginBottom: '32px' }}>
        <div style={guideSectionLabelStyle}>Components</div>
        <div className="flex gap-3">
          {item.components.map((component, i) => (
            <div
              key={component}
              style={{
                ...guideCardBaseStyle,
                padding: '6px 12px',
                fontSize: '13px',
                fontWeight: 500,
                animation: `statCardEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) ${0.15 + i * 0.1}s both`,
              }}
            >
              {component}
            </div>
          ))}
        </div>
      </div>

      {item.stats ? (
        <div style={{ marginBottom: '32px' }}>
          <div style={guideSectionLabelStyle}>Stats</div>
          <div style={{ ...guideCardBaseStyle, padding: '16px' }}>
            <div style={{ fontSize: '13px', color: '#b8e8f5', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{item.stats}</div>
          </div>
        </div>
      ) : null}

      {/* Effect */}
      <div style={{ marginBottom: '32px' }}>
        <div style={guideSectionLabelStyle}>Effect</div>
        <div style={{ ...guideCardBaseStyle, padding: '16px' }}>
          <div style={{ fontSize: '13px', color: '#ccc', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{item.effect}</div>
        </div>
      </div>

      {/* Tags */}
      <div style={{ marginBottom: '32px' }}>
        <div style={guideSectionLabelStyle}>Tags</div>
        <div className="flex flex-wrap gap-2">
          {item.tags.map((tag, i) => (
            <span
              key={tag}
              style={{
                ...guideAccentPillStyle('13px'),
                padding: '6px 12px',
                animation: `pillEnter 0.2s cubic-bezier(0.25, 1, 0.5, 1) ${i * 50}ms both`,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Best On */}
      <div>
        <div style={guideSectionLabelStyle}>Best On</div>
        <div className="flex gap-4">
          {item.bestOn.map((unit, i) => (
            <div
              key={unit}
              style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'2px',cursor:'pointer',animation:`pillEnter 0.2s cubic-bezier(0.25, 1, 0.5, 1) ${i * 50}ms both`}}
              onClick={() => onItemSelect(unit)}
            >
              <img
                src={unitIconUrl(unit)}
                alt={unit}
                title={unit}
                style={{width:'48px',height:'48px',borderRadius:'8px',objectFit:'cover'}}
                onError={(e) => { e.currentTarget.parentElement!.style.display='none' }}
              />
              <div style={{ fontSize: '11px', color: 'var(--color-ally-inactive)' }}>{unit}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
