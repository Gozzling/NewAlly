import type { Match, PlayerStats } from '../types/riot'

/**
 * Calculates aggregate player statistics from a list of matches.
 * Optimized to perform all calculations in a single pass (O(N)) over the matches array.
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

  let top4Count = 0
  let winCount = 0
  let totalPlacement = 0
  let totalLevel = 0
  const placements: number[] = []

  // Comp and Augment stats tracking
  const compStats: Record<string, { count: number; top4: number; wins: number }> = {}
  const augStats: Record<string, number> = {}

  for (const m of matches) {
    const p = m.placement
    placements.push(p)
    totalPlacement += p
    totalLevel += m.level
    if (p <= 4) top4Count++
    if (p === 1) winCount++

    // Comp stats aggregation
    const compKey = m.comp ?? 'Unknown'
    if (!compStats[compKey]) {
      compStats[compKey] = { count: 0, top4: 0, wins: 0 }
    }
    const cs = compStats[compKey]
    cs.count++
    if (p <= 4) cs.top4++
    if (p === 1) cs.wins++

    // Augment stats aggregation
    for (const a of m.augments) {
      augStats[a] = (augStats[a] ?? 0) + 1
    }
  }

  // Calculate top played comps
  const mostPlayedComps = Object.entries(compStats)
    .map(([comp, s]) => ({
      comp,
      count: s.count,
      top4Rate: Math.round((s.top4 / s.count) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // Calculate win rate by comp
  const winRateByComp: Record<string, number> = {}
  for (const [comp, s] of Object.entries(compStats)) {
    winRateByComp[comp] = Math.round((s.wins / s.count) * 100)
  }

  // Calculate most picked augments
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
