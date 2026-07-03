import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('playerStatsService benchmark', () => {
  const generateMockMatches = (count: number, uniqueCompsCount: number = 5): Match[] => {
    const comps = Array.from({ length: uniqueCompsCount }, (_, i) => `Comp-${i}`)
    const augments = ['Augment1', 'Augment2', 'Augment3', 'Augment4', 'Augment5', 'Augment6']

    return Array.from({ length: count }, (_, i) => ({
      matchId: `match-${i}`,
      placement: (i % 8) + 1,
      level: 7 + (i % 3),
      date: new Date(),
      gameLength: 1800,
      gameType: 'TFT',
      units: [],
      augments: [augments[i % 6], augments[(i + 1) % 6]],
      traits: [],
      comp: comps[i % uniqueCompsCount],
    }))
  }

  it('calculates stats correctly for a small set', () => {
    const matches: Match[] = [
      { matchId: '1', placement: 1, level: 9, comp: 'CompA', augments: ['A1'], date: new Date(), gameLength: 1, gameType: 'TFT', units: [], traits: [] },
      { matchId: '2', placement: 5, level: 8, comp: 'CompA', augments: ['A1'], date: new Date(), gameLength: 1, gameType: 'TFT', units: [], traits: [] },
      { matchId: '3', placement: 2, level: 8, comp: 'CompB', augments: ['A2'], date: new Date(), gameLength: 1, gameType: 'TFT', units: [], traits: [] },
    ]

    const stats = calculatePlayerStats(matches)
    expect(stats.totalMatches).toBe(3)
    expect(stats.top4Count).toBe(2)
    expect(stats.winCount).toBe(1)
    expect(stats.avgPlacement).toBe(2.7) // (1+5+2)/3 = 2.666 -> 2.7
    expect(stats.avgLevel).toBe(8.3) // (9+8+8)/3 = 8.333 -> 8.3
    expect(stats.winRateByComp['CompA']).toBe(50) // 1 win out of 2 matches
    expect(stats.winRateByComp['CompB']).toBe(0)
  })

  it('performs well with 50,000 matches and 50 unique comps', () => {
    const matches = generateMockMatches(50000, 50)

    const start = performance.now()
    const stats = calculatePlayerStats(matches)
    const end = performance.now()

    const duration = end - start
    console.log(`Execution time for 50,000 matches (50 unique comps): ${duration.toFixed(2)}ms`)

    expect(stats.totalMatches).toBe(50000)
    expect(duration).toBeLessThan(5000)
  })
})
