import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('calculatePlayerStats', () => {
  it('returns empty stats for empty match list', () => {
    const stats = calculatePlayerStats([])
    expect(stats.totalMatches).toBe(0)
    expect(stats.placements).toEqual([])
  })

  it('correctly aggregates stats for multiple matches', () => {
    const matches: Match[] = [
      {
        matchId: '1',
        placement: 1,
        level: 9,
        date: new Date(),
        gameLength: 1800,
        gameType: 'standard',
        units: [],
        augments: ['aug1', 'aug2'],
        traits: [],
        comp: 'Comp A',
      },
      {
        matchId: '2',
        placement: 5,
        level: 8,
        date: new Date(),
        gameLength: 1600,
        gameType: 'standard',
        units: [],
        augments: ['aug1', 'aug3'],
        traits: [],
        comp: 'Comp B',
      },
      {
        matchId: '3',
        placement: 4,
        level: 8,
        date: new Date(),
        gameLength: 1700,
        gameType: 'standard',
        units: [],
        augments: ['aug2', 'aug3'],
        traits: [],
        comp: 'Comp A',
      },
    ]

    const stats = calculatePlayerStats(matches)

    expect(stats.totalMatches).toBe(3)
    expect(stats.top4Count).toBe(2)
    expect(stats.top4Rate).toBe(67) // Math.round((2/3)*100)
    expect(stats.winCount).toBe(1)
    expect(stats.winRate).toBe(33) // Math.round((1/3)*100)
    expect(stats.avgPlacement).toBe(3.3) // (1+5+4)/3 = 3.333... -> 3.3
    expect(stats.avgLevel).toBe(8.3) // (9+8+8)/3 = 8.333... -> 8.3

    // Comp stats
    expect(stats.mostPlayedComps).toHaveLength(2)
    const compA = stats.mostPlayedComps.find(c => c.comp === 'Comp A')
    expect(compA?.count).toBe(2)
    expect(compA?.top4Rate).toBe(100)
    expect(stats.winRateByComp['Comp A']).toBe(50)
    expect(stats.winRateByComp['Comp B']).toBe(0)

    // Augment stats
    expect(stats.mostPickedAugments).toHaveLength(3)
    expect(stats.mostPickedAugments.find(a => a.augment === 'aug1')?.count).toBe(2)
    expect(stats.mostPickedAugments.find(a => a.augment === 'aug2')?.count).toBe(2)
    expect(stats.mostPickedAugments.find(a => a.augment === 'aug3')?.count).toBe(2)
  })

  it('handles matches with missing comp name', () => {
    const matches: Match[] = [
      {
        matchId: '1',
        placement: 1,
        level: 9,
        date: new Date(),
        gameLength: 1800,
        gameType: 'standard',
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
