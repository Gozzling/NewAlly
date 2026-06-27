import type { Match, PlayerStats } from '../types/riot'

/**
 * Calculates aggregated player statistics from a list of match history.
 * Optimized for performance: consolidates multiple array traversals into a single O(N) pass
 * and eliminates nested O(M * N) loops for composition win rates.
 */
export function calculatePlayerStats(matches: Match[]): PlayerStats {
  const totalMatches = matches.length
  if (totalMatches === 0) {
    return {
      totalMatches: 0,
      top4Count: 0,
      top4Rate: 0,
      avgPlacement: 0,
      winCount: 0,
      winRate: 0,
      avgLevel: 0,
      mostPlayedComps: [],
      winRateByComp: {},
      mostPickedAugments: [],
      placements: [],
    }
  }

  // Pre-allocate placements array to avoid dynamic resizing
  const placements = new Array(totalMatches)
  let top4Count = 0
  let winCount = 0
  let totalPlacement = 0
  let totalLevel = 0

  const compStats: Record<string, { count: number; top4: number; wins: number }> = {}
  const augStats: Record<string, number> = {}

  // Single O(N) pass to aggregate all basic metrics and distribution maps
  for (let i = 0; i < totalMatches; i++) {
    const m = matches[i]
    const p = m.placement
    placements[i] = p

    totalPlacement += p
    totalLevel += m.level

    if (p <= 4) top4Count++
    if (p === 1) winCount++

    // Comp stats
    const compKey = m.comp ?? 'Unknown'
    if (!compStats[compKey]) {
      compStats[compKey] = { count: 0, top4: 0, wins: 0 }
    }
    const cs = compStats[compKey]
    cs.count++
    if (p <= 4) cs.top4++
    if (p === 1) cs.wins++

    // Augment stats
    const augments = m.augments
    for (let j = 0; j < augments.length; j++) {
      const a = augments[j]
      augStats[a] = (augStats[a] ?? 0) + 1
    }
  }

  // Derive most played comps in O(M log M) where M is number of unique comps
  const mostPlayedComps = Object.entries(compStats)
    .map(([comp, s]) => ({
      comp,
      count: s.count,
      top4Rate: Math.round((s.top4 / s.count) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // O(M) pass to calculate win rates from pre-aggregated data
  const winRateByComp: Record<string, number> = {}
  for (const comp in compStats) {
    const s = compStats[comp]
    winRateByComp[comp] = Math.round((s.wins / s.count) * 100)
  }

  // Derive most picked augments
  const mostPickedAugments = Object.entries(augStats)
    .map(([augment, count]) => ({ augment, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  return {
    totalMatches,
    top4Count,
    top4Rate: Math.round((top4Count / totalMatches) * 100),
    avgPlacement: Math.round((totalPlacement / totalMatches) * 10) / 10,
    winCount,
    winRate: Math.round((winCount / totalMatches) * 100),
    avgLevel: Math.round((totalLevel / totalMatches) * 10) / 10,
    mostPlayedComps,
    winRateByComp,
    mostPickedAugments,
    placements,
  }
}
