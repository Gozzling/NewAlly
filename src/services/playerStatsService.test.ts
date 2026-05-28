import { describe, it, expect } from 'vitest'
import { calculatePlayerStats } from './playerStatsService'
import type { Match } from '../types/riot'

describe('calculatePlayerStats', () => {
  it('correctly aggregates stats for a single match', () => {
    const matches: Match[] = [{
      matchId: 'm1',
      placement: 1,
      level: 8,
      date: new Date(),
      gameLength: 1800,
      gameType: 'RANKED_TFT',
      units: [],
      augments: ['Aug1', 'Aug2'],
      traits: [],
      comp: 'Comp1',
    }]

    const stats = calculatePlayerStats(matches)
    expect(stats.totalMatches).toBe(1)
    expect(stats.top4Count).toBe(1)
    expect(stats.winCount).toBe(1)
    expect(stats.avgPlacement).toBe(1)
    expect(stats.avgLevel).toBe(8)
    expect(stats.mostPlayedComps).toEqual([{ comp: 'Comp1', count: 1, top4Rate: 100 }])
    expect(stats.winRateByComp).toEqual({ 'Comp1': 100 })
    expect(stats.mostPickedAugments).toEqual([
      { augment: 'Aug1', count: 1 },
      { augment: 'Aug2', count: 1 }
    ])
  })

  it('handles multiple matches with different comps and placements', () => {
    const matches: Match[] = [
      {
        matchId: 'm1',
        placement: 1,
        level: 8,
        date: new Date(),
        gameLength: 1800,
        gameType: 'RANKED_TFT',
        units: [],
        augments: [],
        traits: [],
        comp: 'Comp1',
      },
      {
        matchId: 'm2',
        placement: 5,
        level: 7,
        date: new Date(),
        gameLength: 1700,
        gameType: 'RANKED_TFT',
        units: [],
        augments: [],
        traits: [],
        comp: 'Comp1',
      },
      {
        matchId: 'm3',
        placement: 3,
        level: 9,
        date: new Date(),
        gameLength: 2000,
        gameType: 'RANKED_TFT',
        units: [],
        augments: [],
        traits: [],
        comp: 'Comp2',
      }
    ]

    const stats = calculatePlayerStats(matches)
    expect(stats.totalMatches).toBe(3)
    expect(stats.top4Count).toBe(2)
    expect(stats.winCount).toBe(1)
    expect(stats.avgPlacement).toBe(3) // (1+5+3)/3 = 3
    expect(stats.avgLevel).toBe(8) // (8+7+9)/3 = 8

    // Comp1: 2 games, 1 top4, 1 win. top4Rate=50, winRate=50
    // Comp2: 1 game, 1 top4, 0 wins. top4Rate=100, winRate=0
    expect(stats.mostPlayedComps.find(c => c.comp === 'Comp1')).toEqual({ comp: 'Comp1', count: 2, top4Rate: 50 })
    expect(stats.mostPlayedComps.find(c => c.comp === 'Comp2')).toEqual({ comp: 'Comp2', count: 1, top4Rate: 100 })
    expect(stats.winRateByComp['Comp1']).toBe(50)
    expect(stats.winRateByComp['Comp2']).toBe(0)
  })

  it('returns empty stats for empty input', () => {
    const stats = calculatePlayerStats([])
    expect(stats.totalMatches).toBe(0)
    expect(stats.mostPlayedComps).toHaveLength(0)
  })
})
