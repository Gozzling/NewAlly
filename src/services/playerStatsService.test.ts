import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

function generateMatches(count: number): Match[] {
  // Generate 100 different comps to see O(M * C) impact
  const comps = Array.from({ length: 100 }, (_, i) => `Comp-${i}`)
  const augments = Array.from({ length: 100 }, (_, i) => `Aug-${i}`)

  return Array.from({ length: count }, (_, i) => ({
    matchId: `match-${i}`,
    placement: (i % 8) + 1,
    level: 8 + (i % 2),
    date: new Date(),
    gameLength: 1800,
    gameType: 'standard',
    units: [],
    augments: [augments[i % 100], augments[(i + 1) % 100], augments[(i + 2) % 100]],
    traits: [],
    comp: comps[i % comps.length],
  }))
}

describe('playerStatsService benchmark', () => {
  it('should be fast with 50,000 matches', () => {
    const matches = generateMatches(50000)
    const start = performance.now()
    const stats = calculatePlayerStats(matches)
    const end = performance.now()
    const duration = end - start

    console.log(`Duration for 50,000 matches: ${duration.toFixed(2)}ms`)

    expect(stats.totalMatches).toBe(50000)
    expect(stats.top4Count).toBe(25000)
    expect(stats.winCount).toBe(6250)
    expect(stats.avgPlacement).toBe(4.5)
    expect(stats.avgLevel).toBe(8.5)

    // Just verify it's under a reasonable threshold for an unoptimized version
    // and we'll compare later.
  })

  it('correctness check', () => {
    const matches: Match[] = [
      { matchId: '1', placement: 1, level: 8, date: new Date(), gameLength: 1, gameType: 's', units: [], augments: ['A'], traits: [], comp: 'C1' },
      { matchId: '2', placement: 5, level: 9, date: new Date(), gameLength: 1, gameType: 's', units: [], augments: ['B'], traits: [], comp: 'C1' },
    ]
    const stats = calculatePlayerStats(matches)
    expect(stats.totalMatches).toBe(2)
    expect(stats.top4Count).toBe(1)
    expect(stats.winCount).toBe(1)
    expect(stats.avgPlacement).toBe(3)
    expect(stats.avgLevel).toBe(8.5)
    expect(stats.winRateByComp['C1']).toBe(50)
  })
})
