import { describe, it, expect, vi } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

const mockMatches: Match[] = [
  {
    matchId: '1',
    placement: 1,
    level: 8,
    date: new Date(),
    gameLength: 1800,
    gameType: 'RANKED_TFT',
    units: ['Unit1', 'Unit2'],
    augments: ['Augment1', 'Augment2'],
    traits: ['Trait1'],
    comp: 'Comp1'
  },
  {
    matchId: '2',
    placement: 5,
    level: 7,
    date: new Date(),
    gameLength: 1500,
    gameType: 'RANKED_TFT',
    units: ['Unit1', 'Unit3'],
    augments: ['Augment1', 'Augment3'],
    traits: ['Trait1'],
    comp: 'Comp2'
  },
  {
    matchId: '3',
    placement: 3,
    level: 9,
    date: new Date(),
    gameLength: 2000,
    gameType: 'RANKED_TFT',
    units: ['Unit2', 'Unit3'],
    augments: ['Augment2', 'Augment3'],
    traits: ['Trait2'],
    comp: 'Comp1'
  }
]

describe('playerStatsService', () => {
  it('correctly calculates basic stats', () => {
    const stats = calculatePlayerStats(mockMatches)
    expect(stats.totalMatches).toBe(3)
    expect(stats.top4Count).toBe(2)
    expect(stats.top4Rate).toBe(67)
    expect(stats.winCount).toBe(1)
    expect(stats.winRate).toBe(33)
    expect(stats.avgPlacement).toBe(3)
    expect(stats.avgLevel).toBe(8)
  })

  it('correctly calculates comp stats', () => {
    const stats = calculatePlayerStats(mockMatches)
    expect(stats.mostPlayedComps[0].comp).toBe('Comp1')
    expect(stats.mostPlayedComps[0].count).toBe(2)
    expect(stats.winRateByComp['Comp1']).toBe(50)
    expect(stats.winRateByComp['Comp2']).toBe(0)
  })

  it('correctly calculates augment stats', () => {
    const stats = calculatePlayerStats(mockMatches)
    const aug1 = stats.mostPickedAugments.find(a => a.augment === 'Augment1')
    expect(aug1?.count).toBe(2)
  })

  it('handles empty matches', () => {
    const stats = calculatePlayerStats([])
    expect(stats.totalMatches).toBe(0)
    expect(stats.mostPlayedComps).toEqual([])
  })

  it('performance benchmark', () => {
    const largeMatchSet: Match[] = []
    const matchCount = 50000
    for (let i = 0; i < matchCount; i++) {
      largeMatchSet.push({
        ...mockMatches[i % 3],
        matchId: String(i)
      })
    }

    const start = performance.now()
    const stats = calculatePlayerStats(largeMatchSet)
    const end = performance.now()

    console.log(`Calculation for ${largeMatchSet.length} matches took ${end - start}ms`)
    expect(stats.totalMatches).toBe(matchCount)
  })
})
