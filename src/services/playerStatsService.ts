import type { Match, PlayerStats } from '../types/riot'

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

  let top4Count = 0
  let winCount = 0
  let totalPlacement = 0
  let totalLevel = 0
  const placements: number[] = []

  // Comp stats: accumulate count, top 4s, and wins in a single pass to avoid O(M * C) complexity
  const compStats: Record<string, { count: number; top4: number; wins: number }> = {}

  // Augment stats: accumulate counts in the same pass
  const augStats: Record<string, number> = {}

  // Single pass over matches to calculate all core metrics
  // Optimization: Reduces 7+ iterations down to 1, eliminating nested filter calls
  for (const m of matches) {
    const p = m.placement
    placements.push(p)
    totalPlacement += p
    totalLevel += m.level

    if (p <= 4) top4Count++
    if (p === 1) winCount++

    // Comp stats grouping
    const compKey = m.comp ?? 'Unknown'
    if (!compStats[compKey]) {
      compStats[compKey] = { count: 0, top4: 0, wins: 0 }
    }
    compStats[compKey].count++
    if (p <= 4) compStats[compKey].top4++
    if (p === 1) compStats[compKey].wins++

    // Augment stats accumulation
    for (const a of m.augments) {
      augStats[a] = (augStats[a] ?? 0) + 1
    }
  }

  const avgPlacement = totalPlacement / totalMatches
  const avgLevel = totalLevel / totalMatches

  const mostPlayedComps = Object.entries(compStats)
    .map(([comp, s]) => ({
      comp,
      count: s.count,
      top4Rate: Math.round((s.top4 / s.count) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // Optimization: O(1) lookup of pre-calculated wins per comp instead of O(M) filter in each iteration
  const winRateByComp: Record<string, number> = {}
  for (const [comp, s] of Object.entries(compStats)) {
    winRateByComp[comp] = Math.round((s.wins / s.count) * 100)
  }

  const mostPickedAugments = Object.entries(augStats)
    .map(([augment, count]) => ({ augment, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  return {
    totalMatches,
    top4Count,
    top4Rate: Math.round((top4Count / totalMatches) * 100),
    avgPlacement: Math.round(avgPlacement * 10) / 10,
    winCount,
    winRate: Math.round((winCount / totalMatches) * 100),
    avgLevel: Math.round(avgLevel * 10) / 10,
    mostPlayedComps,
    winRateByComp,
    mostPickedAugments,
    placements,
  }
}
