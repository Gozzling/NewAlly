import type { Match, PlayerStats } from '../types/riot'

/**
 * Calculates aggregated player statistics from a list of matches.
 * Performance Optimization: Consolidates multiple array traversals into a single pass O(N) loop.
 * This avoids redundant filter/map/reduce calls and replaces O(C * N) win rate calculation
 * with O(N + C) by accumulating composition wins during the primary traversal.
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
  const compStats: Record<string, { count: number; top4: number; wins: number }> = {}
  const augStats: Record<string, number> = {}

  // Single-pass optimization O(N)
  for (let i = 0; i < totalMatches; i++) {
    const m = matches[i]
    const p = m.placement
    placements.push(p)

    // Global counters
    if (p <= 4) top4Count++
    if (p === 1) winCount++
    totalPlacement += p
    totalLevel += m.level

    // Comp stats counters
    const key = m.comp ?? 'Unknown'
    if (!compStats[key]) {
      compStats[key] = { count: 0, top4: 0, wins: 0 }
    }
    const cs = compStats[key]
    cs.count++
    if (p <= 4) cs.top4++
    if (p === 1) cs.wins++

    // Augment counters
    const augs = m.augments
    for (let j = 0; j < augs.length; j++) {
      const a = augs[j]
      augStats[a] = (augStats[a] ?? 0) + 1
    }
  }

  const avgPlacement = totalPlacement / totalMatches
  const avgLevel = totalLevel / totalMatches

  // Derive most played comps O(C log C)
  const mostPlayedComps = Object.entries(compStats)
    .map(([comp, s]) => ({
      comp,
      count: s.count,
      top4Rate: Math.round((s.top4 / s.count) * 100),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // Derive win rates by comp O(C)
  const winRateByComp: Record<string, number> = {}
  for (const comp in compStats) {
    const s = compStats[comp]
    winRateByComp[comp] = Math.round((s.wins / s.count) * 100)
  }

  // Derive most picked augments O(A log A)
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
