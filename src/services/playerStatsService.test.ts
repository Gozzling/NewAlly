import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('playerStatsService', () => {
  const mockMatches: Match[] = [
    {
      matchId: '1',
      placement: 1,
      level: 8,
      date: new Date(),
      gameLength: 1800,
      gameType: 'Ranked',
      units: [],
      augments: ['Aug1', 'Aug2'],
      traits: [],
      comp: 'CompA'
    },
    {
      matchId: '2',
      placement: 5,
      level: 7,
      date: new Date(),
      gameLength: 1700,
      gameType: 'Ranked',
      units: [],
      augments: ['Aug1', 'Aug3'],
      traits: [],
      comp: 'CompB'
    },
    {
      matchId: '3',
      placement: 2,
      level: 9,
      date: new Date(),
      gameLength: 1900,
      gameType: 'Ranked',
      units: [],
      augments: ['Aug2', 'Aug4'],
      traits: [],
      comp: 'CompA'
    }
  ]

  it('calculates aggregate stats correctly', () => {
    const stats = calculatePlayerStats(mockMatches)

    expect(stats.totalMatches).toBe(3)
    expect(stats.top4Count).toBe(2)
    expect(stats.top4Rate).toBe(67) // 2/3
    expect(stats.winCount).toBe(1)
    expect(stats.winRate).toBe(33) // 1/3
    expect(stats.avgPlacement).toBe(2.7) // (1+5+2)/3 = 2.666...
    expect(stats.avgLevel).toBe(8) // (8+7+9)/3 = 8
    expect(stats.placements).toEqual([1, 5, 2])
  })

  it('calculates comp stats correctly', () => {
    const stats = calculatePlayerStats(mockMatches)

    expect(stats.mostPlayedComps).toHaveLength(2)
    const compA = stats.mostPlayedComps.find(c => c.comp === 'CompA')
    const compB = stats.mostPlayedComps.find(c => c.comp === 'CompB')

    expect(compA?.count).toBe(2)
    expect(compA?.top4Rate).toBe(100)
    expect(compB?.count).toBe(1)
    expect(compB?.top4Rate).toBe(0)

    expect(stats.winRateByComp['CompA']).toBe(50) // 1 win in 2 matches
    expect(stats.winRateByComp['CompB']).toBe(0)
  })

  it('calculates augment stats correctly', () => {
    const stats = calculatePlayerStats(mockMatches)

    expect(stats.mostPickedAugments).toHaveLength(4)
    const aug1 = stats.mostPickedAugments.find(a => a.augment === 'Aug1')
    const aug2 = stats.mostPickedAugments.find(a => a.augment === 'Aug2')

    expect(aug1?.count).toBe(2)
    expect(aug2?.count).toBe(2)
  })

  it('handles empty matches array', () => {
    const stats = calculatePlayerStats([])
    expect(stats.totalMatches).toBe(0)
    expect(stats.mostPlayedComps).toEqual([])
  })
})
