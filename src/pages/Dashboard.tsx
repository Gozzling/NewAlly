import { useState, useEffect, useMemo, useCallback } from 'react'
import type { MetaComp } from '../types/tft'
import { CompCardNew as CompCard } from '../components/CompCardNew'
import { StatCard } from '../components/StatCard'
import { Search, TrendingUp, LayoutGrid, Rocket, BadgeCheck } from 'lucide-react'
import { SET_17_PATCH } from '@/meta/tftCurrentSet'
import { MetaCompsSkeleton } from '@/components/AllyLoading'
import { inferTraitsFromUnitNames } from '@/domain/normalize/inferTraits'
import { useAppStore } from '@/store/useAppStore'

import { COMP_TIERS, ENRICHED_META_COMPS, type EnrichedMetaComp } from '@/lib/metaCompDisplay'

const TIERS = COMP_TIERS
type Tier = (typeof TIERS)[number]

export interface DashboardProps {
  onNavigate?: (page: string) => void
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const [activeTier, setActiveTier] = useState<Tier | 'all'>('all')
  const [search, setSearch] = useState('')
  const [comps, setComps] = useState<EnrichedMetaComp[]>([])
  const [loading, setLoading] = useState(true)
  const [pinnedCompNames, setPinnedCompNames] = useState<Set<string>>(new Set());

  const addSavedComp = useAppStore((s) => s.addSavedComp)
  const setPendingTeamBuilderComp = useAppStore((s) => s.setPendingTeamBuilderComp)
  const setActiveGuideComp = useAppStore((s) => s.setActiveGuideComp)
  const toggleGuideMode = useAppStore((s) => s.toggleGuideMode)

  const handlePinToggle = useCallback((compName: string) => {
    setPinnedCompNames(prev => {
      const newSet = new Set(prev);
      if (newSet.has(compName)) newSet.delete(compName);
      else newSet.add(compName);
      return newSet;
    });
  }, []);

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

  useEffect(() => {
    setComps(ENRICHED_META_COMPS)
    setLoading(false)
  }, [])

  /**
   * Consolidate filtering and partitioning into a single O(N) pass.
   * Performance Impact: Reduces array traversals from 4-5 down to 1.
   */
  const sortedFiltered = useMemo(() => {
    const pinned: EnrichedMetaComp[] = []
    const others: EnrichedMetaComp[] = []
    const q = search.trim().toLowerCase()

    for (let i = 0; i < comps.length; i++) {
      const c = comps[i]
      // 1. Tier Filter
      if (activeTier !== 'all' && c.tier !== activeTier) continue

      // 2. Search Filter
      if (q) {
        const matchesName = c.compName.toLowerCase().includes(q)
        const matchesUnit = c.requiredUnits.some((u) => u.toLowerCase().includes(q))
        if (!matchesName && !matchesUnit) continue
      }

      // 3. Partition by Pin status
      if (pinnedCompNames.has(c.compName)) {
        pinned.push(c)
      } else {
        others.push(c)
      }
    }
    return [...pinned, ...others]
  }, [comps, activeTier, search, pinnedCompNames])

  /**
   * Consolidate header stats calculation into a single O(N) pass.
   */
  const { avgWinRate, sTierCount } = useMemo(() => {
    if (comps.length === 0) return { avgWinRate: 0, sTierCount: 0 }
    let totalWinRate = 0
    let sTier = 0
    for (let i = 0; i < comps.length; i++) {
      totalWinRate += comps[i].winRate
      if (comps[i].tier === 'S') sTier++
    }
    return {
      avgWinRate: Math.round(totalWinRate / comps.length),
      sTierCount: sTier,
    }
  }, [comps])

  if (loading) {
    return (
      <div className="space-y-4 py-2" aria-busy="true" aria-label="Loading meta comps">
        <MetaCompsSkeleton rows={8} />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Set 17 Badge */}
      <div className="flex items-center gap-3 bg-ally-card border border-ally-border rounded-lg p-3">
        <div className="w-9 h-9 rounded-lg bg-ally-accent/10 flex items-center justify-center text-ally-accent">
          <Rocket className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <div className="text-subheading font-bold text-white flex items-center gap-1.5">
            Set {SET_17_PATCH.setNumber}: {SET_17_PATCH.setName}
            <BadgeCheck className="w-3.5 h-3.5 text-ally-accent" />
          </div>
          <div className="text-caption text-neutral-400">Current patch: {SET_17_PATCH.patch} &middot; {SET_17_PATCH.tftPatch}</div>
        </div>
        <div className="px-2 py-1 rounded bg-green-500/10 border border-green-500/20 text-green-400 text-caption font-semibold">Active</div>
      </div>

      {/* Header stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Total Comps" value={String(comps.length)} subtext="Meta viable builds" />
        <StatCard label="Avg Win Rate" value={`${avgWinRate}%`} valueClass="text-ally-accent" />
        <StatCard label="S-Tier" value={String(sTierCount)} valueClass="text-yellow-400" />
      </div>

      {/* Search + Tabs */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ally-muted" />
          <input
            type="text"
            placeholder="Search comps, units, traits..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-ally-card border border-ally-border rounded-lg pl-9 pr-3 py-2 text-body text-white placeholder-ally-muted focus:outline-none focus:border-ally-accent"
          />
        </div>
        <div className="flex gap-1 bg-ally-card border border-ally-border rounded-lg p-1">
          <button
            onClick={() => setActiveTier('all')}
            className={`px-3 py-1.5 rounded text-caption font-medium transition-colors ${activeTier === 'all' ? 'bg-ally-hover text-white' : 'text-ally-muted hover:text-white'}`}
          >
            <LayoutGrid className="w-3.5 h-3.5 inline mr-1" />
            All
          </button>
          {TIERS.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTier(t)}
              className={`px-3 py-1.5 rounded text-caption font-bold transition-colors ${
                activeTier === t
                  ? t === 'S'
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : t === 'A'
                      ? 'bg-green-500/20 text-green-400'
                      : t === 'B'
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'bg-neutral-500/20 text-neutral-400'
                  : 'text-ally-muted hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Comp list */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-caption uppercase tracking-widest text-ally-muted">
          <TrendingUp className="w-3.5 h-3.5" />
          {sortedFiltered.length} comps shown
        </div>
        {sortedFiltered.map((comp) => (
          <CompCard
            key={comp.compName}
            comp={comp}
            isPinned={pinnedCompNames.has(comp.compName)}
            onPinToggle={handlePinToggle}
            onImport={handleImport}
            onOverlayToggle={handleOverlayToggle}
          />
        ))}
        {sortedFiltered.length === 0 && (
          <div className="text-center py-12 text-ally-muted text-body">No comps match your search.</div>
        )}
      </div>
    </div>
  )
}
