import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('playerStatsService benchmark', () => {
  it('calculates stats correctly', () => {
    const matches: Match[] = [
      {
        matchId: '1',
        placement: 1,
        level: 8,
        comp: 'Comp A',
        augments: ['Aug 1', 'Aug 2'],
        date: new Date(),
        gameLength: 1800,
        gameType: 'standard',
        units: ['Unit A'],
        traits: ['Trait A'],
      },
      {
        matchId: '2',
        placement: 4,
        level: 9,
        comp: 'Comp B',
        augments: ['Aug 2', 'Aug 3'],
        date: new Date(),
        gameLength: 1800,
        gameType: 'standard',
        units: ['Unit B'],
        traits: ['Trait B'],
      },
      {
        matchId: '3',
        placement: 5,
        level: 7,
        comp: 'Comp A',
        augments: ['Aug 1'],
        date: new Date(),
        gameLength: 1800,
        gameType: 'standard',
        units: ['Unit A'],
        traits: ['Trait A'],
      },
    ]

    const stats = calculatePlayerStats(matches)

    expect(stats.totalMatches).toBe(3)
    expect(stats.top4Count).toBe(2)
    expect(stats.winCount).toBe(1)
    expect(stats.avgPlacement).toBe(3.3)
    expect(stats.avgLevel).toBe(8)
    expect(stats.winRateByComp['Comp A']).toBe(50)
    expect(stats.winRateByComp['Comp B']).toBe(0)
  })

  it('performs well with 50,000 matches', () => {
    const matches: Match[] = Array.from({ length: 50000 }, (_, i) => ({
      matchId: String(i),
      placement: (i % 8) + 1,
      level: 7 + (i % 3),
      comp: `Comp ${i % 20}`,
      augments: [`Aug ${i % 50}`, `Aug ${(i + 1) % 50}`],
      date: new Date(),
      gameLength: 1800,
      gameType: 'standard',
      units: [`Unit ${i % 10}`],
      traits: [`Trait ${i % 5}`],
    }))

    const start = performance.now()
    const stats = calculatePlayerStats(matches)
    const end = performance.now()

    console.log(`Execution time for 50,000 matches: ${(end - start).toFixed(2)}ms`)

    expect(stats.totalMatches).toBe(50000)
    expect(stats.top4Count).toBe(25000)
    expect(stats.winCount).toBe(6250)
  })
})
