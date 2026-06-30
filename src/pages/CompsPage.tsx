import { useCallback, useMemo, useState } from 'react'
import { CompCard } from '@/components/CompCard'
import { CompFilters } from '@/components/CompFilters'
import { GuideLayout } from '@/components/GuideLayout'
import { SET_17_PATCH } from '@/meta/tftCurrentSet'
import { ENRICHED_META_COMPS, type EnrichedMetaComp } from '@/lib/metaCompDisplay'
import { guideCardBaseStyle, guideEmptyStateStyle, setGuideCardHover } from '@/lib/guideTokens'
import { inferTraitsFromUnitNames } from '@/domain/normalize/inferTraits'
import { useAppStore } from '@/store/useAppStore'
import type { MetaComp } from '@/types/tft'

const PIN_STORAGE_KEY = 'tft-ally::pinned-meta-comps'

function loadPinnedNames(): Set<string> {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return new Set()
    return new Set(parsed.filter((x): x is string => typeof x === 'string'))
  } catch {
    return new Set()
  }
}

function savePinnedNames(names: Set<string>): void {
  try {
    localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify([...names]))
  } catch {
    /* ignore */
  }
}

export interface CompsPageProps {
  onNavigate?: (page: string) => void
}

export function CompsPage({ onNavigate }: CompsPageProps) {
  const [tierFilter, setTierFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [pinnedNames, setPinnedNames] = useState<Set<string>>(loadPinnedNames)

  const addSavedComp = useAppStore((s) => s.addSavedComp)
  const setPendingTeamBuilderComp = useAppStore((s) => s.setPendingTeamBuilderComp)
  const setActiveGuideComp = useAppStore((s) => s.setActiveGuideComp)
  const toggleGuideMode = useAppStore((s) => s.toggleGuideMode)

  const handlePinToggle = useCallback((compName: string) => {
    setPinnedNames((prev) => {
      const next = new Set(prev)
      if (next.has(compName)) next.delete(compName)
      else next.add(compName)
      savePinnedNames(next)
      return next
    })
  }, [])

  const handleImport = useCallback(
    (comp: MetaComp) => {
      addSavedComp({
        id: `meta-${Date.now()}`,
        name: comp.compName,
        units: [...comp.requiredUnits],
        timestamp: Date.now(),
      })
      setPendingTeamBuilderComp(comp)
      onNavigate?.('team-builder')
    },
    [addSavedComp, setPendingTeamBuilderComp, onNavigate],
  )

  const handleOverlayToggle = useCallback(
    (comp: MetaComp) => {
      const traits = inferTraitsFromUnitNames(comp.requiredUnits).map((t) => t.displayName)
      setActiveGuideComp({ units: [...comp.requiredUnits], traits })
      toggleGuideMode(true)
    },
    [setActiveGuideComp, toggleGuideMode],
  )

  /**
   * Performance Optimization: Single-pass O(N) loop for filtering and partitioning meta comps.
   * Consolidates tier filtering, search, and pin sorting into one traversal.
   */
  const filtered = useMemo(() => {
    const pinned: EnrichedMetaComp[] = [];
    const rest: EnrichedMetaComp[] = [];
    const q = search.trim().toLowerCase();

    for (const comp of ENRICHED_META_COMPS) {
      // 1. Tier Filter
      if (tierFilter !== 'All' && comp.tier !== tierFilter) continue;

      // 2. Search Filter
      if (q) {
        const matchesName = comp.compName.toLowerCase().includes(q);
        const matchesUnits = comp.requiredUnits.some((u) => u.toLowerCase().includes(q));
        const matchesCarries = comp.carries.some((carry) => carry.name.toLowerCase().includes(q));
        if (!matchesName && !matchesUnits && !matchesCarries) continue;
      }

      // 3. Partition by Pin
      if (pinnedNames.has(comp.compName)) {
        pinned.push(comp);
      } else {
        rest.push(comp);
      }
    }

    return [...pinned, ...rest];
  }, [tierFilter, search, pinnedNames])

  /**
   * Performance Optimization: Consolidate stats into a single-pass O(N) traversal.
   */
  const stats = useMemo(() => {
    const all = ENRICHED_META_COMPS
    let totalWin = 0;
    let totalTop4 = 0;
    let sTier = 0;

    for (const comp of all) {
      totalWin += comp.winRate;
      totalTop4 += comp.top4Rate;
      if (comp.tier === 'S') sTier++;
    }

    return {
      total: all.length,
      avgWin: all.length > 0 ? Math.round(totalWin / all.length) : 0,
      sTier,
      avgTop4: all.length > 0 ? Math.round(totalTop4 / all.length) : 0
    }
  }, [])

  const statTiles = [
    { label: 'Meta comps', value: String(stats.total) },
    { label: 'Avg win', value: `${stats.avgWin}%` },
    { label: 'S-tier', value: String(stats.sTier) },
    { label: 'Avg top 4', value: `${stats.avgTop4}%` },
  ]

  return (
    <GuideLayout
      sidebar={
        <CompFilters
          tier={tierFilter}
          setTier={setTierFilter}
          search={search}
          setSearch={setSearch}
          resultCount={filtered.length}
        />
      }
    >
      <p className="mb-3 font-display text-[10px] uppercase tracking-widest text-ally-muted">
        Set {SET_17_PATCH.setNumber}: {SET_17_PATCH.setName} · Patch {SET_17_PATCH.patch} ·{' '}
        {filtered.length} comps{pinnedNames.size > 0 ? ` · ${pinnedNames.size} pinned` : ''}
      </p>

      {/* Stat Tiles */}
      <div className="mb-3 grid grid-cols-4 gap-2">
        {statTiles.map((tile, index) => (
          <div
            key={tile.label}
            style={{
              ...guideCardBaseStyle,
              padding: '10px',
              animation: `cardEnter 0.4s cubic-bezier(0.25, 1, 0.5, 1) ${index * 40}ms both`,
            }}
            onMouseEnter={(e) => setGuideCardHover(e.currentTarget, true)}
            onMouseLeave={(e) => setGuideCardHover(e.currentTarget, false)}
          >
            <div className="mb-1 font-display text-[9px] uppercase tracking-widest text-ally-inactive">
              {tile.label}
            </div>
            <div className="font-numbers text-lg font-bold text-ally-text">{tile.value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 pb-2">
        {filtered.map((comp, index) => (
          <CompCard
            key={comp.compName}
            comp={comp}
            index={index}
            isPinned={pinnedNames.has(comp.compName)}
            onPinToggle={handlePinToggle}
            onImport={handleImport}
            onOverlayToggle={handleOverlayToggle}
          />
        ))}
        {filtered.length === 0 ? (
          <div style={guideEmptyStateStyle}>No comps match your filters. Try another tier or search term.</div>
        ) : null}
      </div>
    </GuideLayout>
  )
}
