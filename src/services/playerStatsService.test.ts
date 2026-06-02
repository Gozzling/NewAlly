import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('playerStatsService', () => {
  it('correctly aggregates stats for a set of matches', () => {
    const matches: Match[] = [
      {
        matchId: '1',
        placement: 1,
        level: 8,
        date: new Date(),
        gameLength: 1800,
        gameType: 'Ranked',
        units: [],
        augments: ['Aug1', 'Aug2', 'Aug3'],
        traits: [],
        comp: 'CompA',
      },
      {
        matchId: '2',
        placement: 4,
        level: 9,
        date: new Date(),
        gameLength: 2000,
        gameType: 'Ranked',
        units: [],
        augments: ['Aug1', 'Aug4', 'Aug5'],
        traits: [],
        comp: 'CompA',
      },
      {
        matchId: '3',
        placement: 8,
        level: 7,
        date: new Date(),
        gameLength: 1500,
        gameType: 'Ranked',
        units: [],
        augments: ['Aug2', 'Aug6', 'Aug7'],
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
    expect(stats.avgPlacement).toBe(4.3)
    expect(stats.avgLevel).toBe(8)
    expect(stats.placements).toEqual([1, 4, 8])

    // Comp stats
    expect(stats.mostPlayedComps).toHaveLength(2)
    expect(stats.mostPlayedComps[0].comp).toBe('CompA')
    expect(stats.mostPlayedComps[0].count).toBe(2)
    expect(stats.mostPlayedComps[0].top4Rate).toBe(100)

    expect(stats.winRateByComp['CompA']).toBe(50)
    expect(stats.winRateByComp['CompB']).toBe(0)

    // Augment stats
    const aug1 = stats.mostPickedAugments.find(a => a.augment === 'Aug1')
    const aug2 = stats.mostPickedAugments.find(a => a.augment === 'Aug2')
    expect(aug1?.count).toBe(2)
    expect(aug2?.count).toBe(2)
  })

  it('handles empty match history', () => {
    const stats = calculatePlayerStats([])
    expect(stats.totalMatches).toBe(0)
    expect(stats.mostPlayedComps).toHaveLength(0)
  })
})
