import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('playerStatsService benchmark', () => {
  const generateMatches = (count: number): Match[] => {
    const comps = ['Kaisa', 'Fiora', 'Xayah', 'Syndra', 'Yasuo']
    const augments = ['Aug1', 'Aug2', 'Aug3', 'Aug4', 'Aug5', 'Aug6']
    return Array.from({ length: count }, (_, i) => ({
      matchId: `match-${i}`,
      placement: (i % 8) + 1,
      level: 7 + (i % 3),
      comp: comps[i % comps.length],
      augments: [augments[i % augments.length], augments[(i + 1) % augments.length]],
      date: new Date(Date.now() - i * 1000 * 60 * 60),
      gameLength: 1800,
      gameType: 'RANKED_TFT',
      units: [],
      traits: [],
    }))
  }

  it('calculates stats correctly', () => {
    const matches = generateMatches(10)
    const stats = calculatePlayerStats(matches)
    expect(stats.totalMatches).toBe(10)
    expect(stats.top4Count).toBe(6)
    expect(stats.winCount).toBe(2)
  })

  it('is fast for large match history', () => {
    const matches = generateMatches(50000)
    const start = performance.now()
    calculatePlayerStats(matches)
    const end = performance.now()
    const duration = end - start
    console.log(`Calculation for 50000 matches took ${duration.toFixed(2)}ms`)
    // Optimization Target: ~15-20ms for 50,000 matches (O(N) single-pass)
    expect(duration).toBeLessThan(100)
  })
})
