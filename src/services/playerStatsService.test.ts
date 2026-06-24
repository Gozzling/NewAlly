import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

function generateMatches(count: number): Match[] {
  const comps = ['Innovator', 'Mutant', 'Socialite', 'Syndicate', 'Yordle']
  const augments = ['Aug1', 'Aug2', 'Aug3', 'Aug4', 'Aug5', 'Aug6', 'Aug7', 'Aug8', 'Aug9', 'Aug10']

  return Array.from({ length: count }, (_, i) => ({
    matchId: `match-${i}`,
    placement: Math.floor(Math.random() * 8) + 1,
    level: Math.floor(Math.random() * 3) + 7,
    date: new Date(),
    gameLength: 1800,
    gameType: 'RANKED_TFT',
    units: [],
    augments: [
      augments[Math.floor(Math.random() * augments.length)],
      augments[Math.floor(Math.random() * augments.length)],
      augments[Math.floor(Math.random() * augments.length)],
    ],
    traits: [],
    comp: comps[Math.floor(Math.random() * comps.length)],
  }))
}

describe('playerStatsService', () => {
  it('calculates stats correctly', () => {
    const matches: Match[] = [
      {
        matchId: '1',
        placement: 1,
        level: 8,
        date: new Date(),
        gameLength: 1800,
        gameType: 'RANKED_TFT',
        units: [],
        augments: ['A1', 'A2'],
        traits: [],
        comp: 'CompA',
      },
      {
        matchId: '2',
        placement: 5,
        level: 9,
        date: new Date(),
        gameLength: 1800,
        gameType: 'RANKED_TFT',
        units: [],
        augments: ['A1', 'A3'],
        traits: [],
        comp: 'CompA',
      },
    ]

    const stats = calculatePlayerStats(matches)
    expect(stats.totalMatches).toBe(2)
    expect(stats.top4Count).toBe(1)
    expect(stats.winCount).toBe(1)
    expect(stats.avgPlacement).toBe(3)
    expect(stats.avgLevel).toBe(8.5)
    expect(stats.winRateByComp['CompA']).toBe(50)
  })

  it('performs well with large datasets', () => {
    const count = 50000
    const matches = generateMatches(count)

    const start = performance.now()
    const stats = calculatePlayerStats(matches)
    const end = performance.now()

    console.log(`Calculation for ${count} matches took ${end - start}ms`)
    expect(stats.totalMatches).toBe(count)
  })
})
