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
  const placements: number[] = new Array(totalMatches)

  // Comp stats: count, top4, and wins
  const compStats: Record<string, { count: number; top4: number; wins: number }> = {}

  // Augment stats
  const augStats: Record<string, number> = {}

  // Single pass O(N) over matches to aggregate all base stats
  for (let i = 0; i < totalMatches; i++) {
    const m = matches[i]
    const p = m.placement
    placements[i] = p

    if (p <= 4) top4Count++
    if (p === 1) winCount++
    totalPlacement += p
    totalLevel += m.level

    const compKey = m.comp ?? 'Unknown'
    if (!compStats[compKey]) {
      compStats[compKey] = { count: 0, top4: 0, wins: 0 }
    }
    const cs = compStats[compKey]
    cs.count++
    if (p <= 4) cs.top4++
    if (p === 1) cs.wins++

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
