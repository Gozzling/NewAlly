import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import { Match } from '../types/riot'

describe('playerStatsService functional verification', () => {
  it('should correctly calculate stats for a mix of matches', () => {
    const matches: Match[] = [
      {
        matchId: '1',
        placement: 1,
        level: 8,
        date: new Date(),
        gameLength: 1800,
        gameType: 'ranked',
        units: [],
        augments: ['A', 'B'],
        traits: [],
        comp: 'CompA',
      },
      {
        matchId: '2',
        placement: 2,
        level: 9,
        date: new Date(),
        gameLength: 1900,
        gameType: 'ranked',
        units: [],
        augments: ['A', 'C'],
        traits: [],
        comp: 'CompA',
      },
      {
        matchId: '3',
        placement: 8,
        level: 7,
        date: new Date(),
        gameLength: 1500,
        gameType: 'ranked',
        units: [],
        augments: ['B', 'D'],
        traits: [],
        comp: 'CompB',
      },
    ]

    const stats = calculatePlayerStats(matches)

    expect(stats.totalMatches).toBe(3)
    expect(stats.top4Count).toBe(2)
    expect(stats.top4Rate).toBe(67)
    expect(stats.winCount).toBe(1)
    expect(stats.winRate).toBe(33)
    expect(stats.avgPlacement).toBe(3.7) // (1+2+8)/3 = 3.666...
    expect(stats.avgLevel).toBe(8) // (8+9+7)/3 = 8

    expect(stats.mostPlayedComps).toContainEqual({ comp: 'CompA', count: 2, top4Rate: 100 })
    expect(stats.mostPlayedComps).toContainEqual({ comp: 'CompB', count: 1, top4Rate: 0 })

    expect(stats.winRateByComp['CompA']).toBe(50)
    expect(stats.winRateByComp['CompB']).toBe(0)

    const augA = stats.mostPickedAugments.find(a => a.augment === 'A')
    const augB = stats.mostPickedAugments.find(a => a.augment === 'B')
    expect(augA?.count).toBe(2)
    expect(augB?.count).toBe(2)
  })

  it('should handle empty matches', () => {
    const stats = calculatePlayerStats([])
    expect(stats.totalMatches).toBe(0)
    expect(stats.mostPlayedComps).toEqual([])
  })

  it('should handle unknown comps', () => {
    const matches: Match[] = [
      {
        matchId: '1',
        placement: 1,
        level: 8,
        date: new Date(),
        gameLength: 1800,
        gameType: 'ranked',
        units: [],
        augments: [],
        traits: [],
        comp: null,
      },
    ]
    const stats = calculatePlayerStats(matches)
    expect(stats.mostPlayedComps[0].comp).toBe('Unknown')
  })
})
