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

  // Pre-allocate placements array for better performance
  const placements = new Array<number>(totalMatches)
  let top4Count = 0
  let winCount = 0
  let totalPlacement = 0
  let totalLevel = 0

  // Comp stats: use a single pass to collect all metrics
  const compStats: Record<string, { count: number; top4: number; wins: number }> = {}
  // Augment stats
  const augStats: Record<string, number> = {}

  // Single pass O(N) loop for all basic stats, comp stats, and augment stats
  for (let i = 0; i < totalMatches; i++) {
    const m = matches[i]
    const p = m.placement
    placements[i] = p

    if (p <= 4) top4Count++
    if (p === 1) winCount++
    totalPlacement += p
    totalLevel += m.level

    // Comp stats collection
    const compKey = m.comp ?? 'Unknown'
    if (!compStats[compKey]) {
      compStats[compKey] = { count: 0, top4: 0, wins: 0 }
    }
    const s = compStats[compKey]
    s.count++
    if (p <= 4) s.top4++
    if (p === 1) s.wins++

    // Augment stats collection
    const augments = m.augments
    for (let j = 0; j < augments.length; j++) {
      const a = augments[j]
      augStats[a] = (augStats[a] ?? 0) + 1
    }
  }

  const avgPlacement = totalPlacement / totalMatches
  const avgLevel = totalLevel / totalMatches

  // Process comp stats
  const winRateByComp: Record<string, number> = {}
  const mostPlayedCompsEntries: Array<{ comp: string; count: number; top4Rate: number }> = []

  for (const comp in compStats) {
    const s = compStats[comp]
    winRateByComp[comp] = Math.round((s.wins / s.count) * 100)
    mostPlayedCompsEntries.push({
      comp,
      count: s.count,
      top4Rate: Math.round((s.top4 / s.count) * 100),
    })
  }

  const mostPlayedComps = mostPlayedCompsEntries
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // Process augment stats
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
