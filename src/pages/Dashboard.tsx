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
   * Performance Optimization: Single-pass O(N) loop for filtering and sorting meta comps.
   * This replaces multiple .filter() calls, reducing array allocations and traversals.
   */
  const displayComps = useMemo(() => {
    const pinned: EnrichedMetaComp[] = [];
    const others: EnrichedMetaComp[] = [];
    const q = search.trim().toLowerCase();

    for (const comp of comps) {
      // 1. Tier Filter
      if (activeTier !== 'all' && comp.tier !== activeTier) continue;

      // 2. Search Filter
      if (q) {
        const matchesName = comp.compName.toLowerCase().includes(q);
        const matchesUnits = comp.requiredUnits.some((u) => u.toLowerCase().includes(q));
        if (!matchesName && !matchesUnits) continue;
      }

      // 3. Partition by Pin
      if (pinnedCompNames.has(comp.compName)) {
        pinned.push(comp);
      } else {
        others.push(comp);
      }
    }

    return {
      list: [...pinned, ...others],
      count: pinned.length + others.length
    };
  }, [comps, activeTier, search, pinnedCompNames]);

  /**
   * Performance Optimization: Consolidate global stats into a single O(N) pass.
   * This avoids redundant iterations for average win rate and S-tier counts.
   */
  const globalStats = useMemo(() => {
    let totalWinRate = 0;
    let sTierCount = 0;

    for (const comp of comps) {
      totalWinRate += comp.winRate || 0;
      if (comp.tier === 'S') sTierCount++;
    }

    return {
      avgWinRate: comps.length > 0 ? Math.round(totalWinRate / comps.length) : 0,
      sTierCount
    };
  }, [comps]);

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
        <StatCard label="Avg Win Rate" value={`${globalStats.avgWinRate}%`} valueClass="text-ally-accent" />
        <StatCard label="S-Tier" value={String(globalStats.sTierCount)} valueClass="text-yellow-400" />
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
          {displayComps.count} comps shown
        </div>
          {displayComps.list.map((comp) => (
            <CompCard
              key={comp.compName}
              comp={comp}
              isPinned={pinnedCompNames.has(comp.compName)}
              onPinToggle={handlePinToggle}
              onImport={handleImport}
              onOverlayToggle={handleOverlayToggle}
            />
          ))}
        {displayComps.count === 0 && (
          <div className="text-center py-12 text-ally-muted text-body">No comps match your search.</div>
        )}
      </div>
    </div>
  )
}
