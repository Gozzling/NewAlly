import { describe, it, expect } from 'vitest';
import { calculatePlayerStats } from './playerStatsService';
import { Match } from '../types/riot';

describe('playerStatsService', () => {
  it('handles empty matches', () => {
    const stats = calculatePlayerStats([]);
    expect(stats.totalMatches).toBe(0);
    expect(stats.top4Count).toBe(0);
    expect(stats.mostPlayedComps).toEqual([]);
    expect(stats.winRateByComp).toEqual({});
  });

  it('calculates basic stats correctly', () => {
    const matches: Partial<Match>[] = [
      { placement: 1, level: 8, comp: 'Comp A', augments: ['Aug 1'] },
      { placement: 5, level: 7, comp: 'Comp B', augments: ['Aug 2'] },
    ];
    const stats = calculatePlayerStats(matches as Match[]);
    expect(stats.totalMatches).toBe(2);
    expect(stats.top4Count).toBe(1);
    expect(stats.winCount).toBe(1);
    expect(stats.avgPlacement).toBe(3);
    expect(stats.avgLevel).toBe(7.5);
    expect(stats.top4Rate).toBe(50);
    expect(stats.winRate).toBe(50);
  });

  it('aggregates comp and augment stats correctly', () => {
    const matches: Partial<Match>[] = [
      { placement: 1, level: 8, comp: 'Comp A', augments: ['Aug 1', 'Aug 2'] },
      { placement: 4, level: 8, comp: 'Comp A', augments: ['Aug 1', 'Aug 3'] },
      { placement: 6, level: 7, comp: 'Comp B', augments: ['Aug 2', 'Aug 3'] },
    ];
    const stats = calculatePlayerStats(matches as Match[]);

    // Comp A: 2 played, 2 top4, 1 win -> top4Rate 100, winRate 50
    // Comp B: 1 played, 0 top4, 0 win -> top4Rate 0, winRate 0

    expect(stats.mostPlayedComps).toHaveLength(2);
    expect(stats.mostPlayedComps[0].comp).toBe('Comp A');
    expect(stats.mostPlayedComps[0].count).toBe(2);
    expect(stats.mostPlayedComps[0].top4Rate).toBe(100);
    expect(stats.winRateByComp['Comp A']).toBe(50);

    expect(stats.winRateByComp['Comp B']).toBe(0);

    // Augments: Aug 1 (2), Aug 2 (2), Aug 3 (2)
    expect(stats.mostPickedAugments).toHaveLength(3);
    expect(stats.mostPickedAugments.every(a => a.count === 2)).toBe(true);
  });
});
