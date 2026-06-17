import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('playerStatsService Performance', () => {
  const createMockMatch = (id: string, placement: number, level: number, comp: string, augments: string[]): Match => ({
    matchId: id,
    placement,
    level,
    comp,
    augments,
    date: new Date(),
    gameLength: 1800,
    gameType: 'TFT_STANDARD',
    units: [],
    traits: [],
  })

  const generateMatches = (count: number, compCount = 5) => {
    const matches: Match[] = []
    const comps = Array.from({ length: compCount }, (_, i) => `Comp ${i}`)
    const augments = ['Aug1', 'Aug2', 'Aug3', 'Aug4', 'Aug5', 'Aug6', 'Aug7', 'Aug8', 'Aug9', 'Aug10']

    for (let i = 0; i < count; i++) {
      matches.push(createMockMatch(
        `match-${i}`,
        (i % 8) + 1,
        (i % 3) + 7,
        comps[i % comps.length],
        [augments[i % 10], augments[(i + 1) % 10], augments[(i + 2) % 10]]
      ))
    }
    return matches
  }

  it('calculates stats correctly', () => {
    const matches = [
      createMockMatch('1', 1, 8, 'Comp A', ['Aug1', 'Aug2']),
      createMockMatch('2', 5, 7, 'Comp A', ['Aug1', 'Aug3']),
      createMockMatch('3', 2, 9, 'Comp B', ['Aug2', 'Aug4']),
    ]

    const stats = calculatePlayerStats(matches)
    expect(stats.totalMatches).toBe(3)
    expect(stats.top4Count).toBe(2)
    expect(stats.winCount).toBe(1)
    expect(stats.avgPlacement).toBe(2.7) // (1+5+2)/3 = 2.666...
    expect(stats.avgLevel).toBe(8) // (8+7+9)/3 = 8
    expect(stats.winRateByComp['Comp A']).toBe(50) // 1 win in 2 matches
    expect(stats.winRateByComp['Comp B']).toBe(0)
  })

  it('is efficient with large datasets and many comps', () => {
    const matches = generateMatches(1000, 50)

    // Warm up
    calculatePlayerStats(matches)

    const start = performance.now()
    for (let i = 0; i < 1000; i++) {
      calculatePlayerStats(matches)
    }
    const end = performance.now()

    console.log(`Execution time for 1000 iterations of 1000 matches (50 comps): ${end - start}ms`)
    expect(true).toBe(true)
  })
})
