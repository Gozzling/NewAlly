import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('playerStatsService benchmark', () => {
  it('should calculate stats correctly', () => {
    const matches: Match[] = [
      {
        matchId: '1',
        placement: 1,
        level: 8,
        date: new Date(),
        gameLength: 1800,
        gameType: 'standard',
        units: [],
        augments: ['Aug1', 'Aug2'],
        traits: [],
        comp: 'CompA',
      },
      {
        matchId: '2',
        placement: 5,
        level: 7,
        date: new Date(),
        gameLength: 1500,
        gameType: 'standard',
        units: [],
        augments: ['Aug1', 'Aug3'],
        traits: [],
        comp: 'CompB',
      },
    ]

    const stats = calculatePlayerStats(matches)
    expect(stats.totalMatches).toBe(2)
    expect(stats.top4Count).toBe(1)
    expect(stats.winCount).toBe(1)
    expect(stats.avgPlacement).toBe(3)
    expect(stats.avgLevel).toBe(7.5)
    expect(stats.winRateByComp['CompA']).toBe(100)
    expect(stats.winRateByComp['CompB']).toBe(0)
  })

  it('performance benchmark with 50,000 matches', () => {
    const matches: Match[] = Array.from({ length: 50000 }, (_, i) => ({
      matchId: String(i),
      placement: (i % 8) + 1,
      level: 7 + (i % 3),
      date: new Date(),
      gameLength: 1800,
      gameType: 'standard',
      units: [],
      augments: [`Aug${i % 20}`, `Aug${(i + 1) % 20}`],
      traits: [],
      comp: `Comp${i % 50}`, // 50 different comps
    }))

    const start = performance.now()
    const stats = calculatePlayerStats(matches)
    const end = performance.now()

    console.log(`Execution time for 50,000 matches: ${(end - start).toFixed(2)}ms`)

    expect(stats.totalMatches).toBe(50000)
  })
})
