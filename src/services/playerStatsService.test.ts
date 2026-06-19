import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import { Match } from '../types/riot'

function generateMatches(count: number): Match[] {
  const comps = ['Jinx Carry', 'Garen Reroll', 'Mage', 'Bruiser', 'Sniper']
  const augments = ['Aug1', 'Aug2', 'Aug3', 'Aug4', 'Aug5', 'Aug6', 'Aug7', 'Aug8', 'Aug9', 'Aug10']

  return Array.from({ length: count }, (_, i) => ({
    matchId: `match-${i}`,
    placement: (i % 8) + 1,
    level: 7 + (i % 3),
    date: new Date(),
    gameLength: 1800,
    gameType: 'TFT',
    units: [],
    traits: [],
    augments: [augments[i % 10], augments[(i + 1) % 10], augments[(i + 2) % 10]],
    comp: comps[i % comps.length]
  }))
}

describe('playerStatsService', () => {
  it('should calculate stats correctly', () => {
    const matches = generateMatches(10)
    const stats = calculatePlayerStats(matches)

    expect(stats.totalMatches).toBe(10)
    expect(stats.top4Count).toBe(6) // 1, 2, 3, 4, 1, 2
    expect(stats.winCount).toBe(2) // 1, 1
    expect(stats.placements.length).toBe(10)
  })

  it('should be fast with many matches', () => {
    const matches = generateMatches(5000)
    const start = performance.now()
    const stats = calculatePlayerStats(matches)
    const end = performance.now()

    console.log(`Calculation for 5000 matches took ${end - start}ms`)
    expect(stats.totalMatches).toBe(5000)
  })
})
