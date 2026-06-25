import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

function generateMatches(count: number): Match[] {
  const comps = ['Joker', 'Duelist', 'Mage', 'Vanguard', 'Assassin']
  const augments = ['Aug1', 'Aug2', 'Aug3', 'Aug4', 'Aug5', 'Aug6', 'Aug7', 'Aug8', 'Aug9', 'Aug10']

  return Array.from({ length: count }, (_, i) => ({
    matchId: `match-${i}`,
    placement: (i % 8) + 1,
    level: 7 + (i % 3),
    date: new Date(),
    gameLength: 1800,
    gameType: 'RANKED_TFT',
    units: [],
    augments: [
      augments[i % augments.length],
      augments[(i + 1) % augments.length],
      augments[(i + 2) % augments.length],
    ],
    traits: [],
    comp: comps[i % comps.length],
  }))
}

describe('playerStatsService', () => {
  it('correctly calculates stats for a small set of matches', () => {
    const matches: Match[] = [
      {
        matchId: '1',
        placement: 1,
        level: 9,
        date: new Date(),
        gameLength: 2000,
        gameType: 'RANKED_TFT',
        units: [],
        augments: ['A', 'B', 'C'],
        traits: [],
        comp: 'Duelist',
      },
      {
        matchId: '2',
        placement: 5,
        level: 8,
        date: new Date(),
        gameLength: 1800,
        gameType: 'RANKED_TFT',
        units: [],
        augments: ['B', 'C', 'D'],
        traits: [],
        comp: 'Mage',
      },
    ]

    const stats = calculatePlayerStats(matches)
    expect(stats.totalMatches).toBe(2)
    expect(stats.top4Count).toBe(1)
    expect(stats.winCount).toBe(1)
    expect(stats.avgPlacement).toBe(3)
    expect(stats.avgLevel).toBe(8.5)
    expect(stats.winRateByComp['Duelist']).toBe(100)
    expect(stats.winRateByComp['Mage']).toBe(0)
  })

  it('performs well with a large number of matches (benchmark)', () => {
    const count = 1000
    const matches = generateMatches(count)

    const start = performance.now()
    const stats = calculatePlayerStats(matches)
    const end = performance.now()

    console.log(`Calculation for ${count} matches took ${(end - start).toFixed(4)}ms`)

    expect(stats.totalMatches).toBe(count)
    // Basic validation of stats
    expect(stats.placements.length).toBe(count)
  })
})
