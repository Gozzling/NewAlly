import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('playerStatsService', () => {
  it('correctly calculates stats for a sample match history', () => {
    const mockMatches: Partial<Match>[] = [
      {
        matchId: 'm1',
        placement: 1,
        level: 8,
        comp: 'Arcane',
        augments: ['Aug1', 'Aug2', 'Aug3'],
      },
      {
        matchId: 'm2',
        placement: 5,
        level: 7,
        comp: 'Bruiser',
        augments: ['Aug1', 'Aug4', 'Aug5'],
      },
      {
        matchId: 'm3',
        placement: 3,
        level: 9,
        comp: 'Arcane',
        augments: ['Aug2', 'Aug6', 'Aug7'],
      },
    ]

    const stats = calculatePlayerStats(mockMatches as Match[])

    expect(stats.totalMatches).toBe(3)
    expect(stats.top4Count).toBe(2)
    expect(stats.top4Rate).toBe(67) // Math.round(2/3 * 100)
    expect(stats.winCount).toBe(1)
    expect(stats.winRate).toBe(33) // Math.round(1/3 * 100)
    expect(stats.avgPlacement).toBe(3.0) // (1+5+3)/3 = 3
    expect(stats.avgLevel).toBe(8.0) // (8+7+9)/3 = 8

    // Comp stats
    expect(stats.winRateByComp['Arcane']).toBe(50) // 1 win in 2 matches
    expect(stats.winRateByComp['Bruiser']).toBe(0)

    const arcaneStats = stats.mostPlayedComps.find(c => c.comp === 'Arcane')
    expect(arcaneStats?.count).toBe(2)
    expect(arcaneStats?.top4Rate).toBe(100) // Both matches were top 4

    // Augment stats
    const aug1 = stats.mostPickedAugments.find(a => a.augment === 'Aug1')
    expect(aug1?.count).toBe(2)
    const aug2 = stats.mostPickedAugments.find(a => a.augment === 'Aug2')
    expect(aug2?.count).toBe(2)
    const aug3 = stats.mostPickedAugments.find(a => a.augment === 'Aug3')
    expect(aug3?.count).toBe(1)
  })

  it('handles empty match history', () => {
    const stats = calculatePlayerStats([])
    expect(stats.totalMatches).toBe(0)
    expect(stats.mostPlayedComps).toEqual([])
  })
})
