import { describe, it, expect } from 'vitest';
import { calculatePlayerStats } from './playerStatsService';
import type { Match } from '../types/riot';

function generateMatches(count: number): Match[] {
  const matches: Match[] = [];
  const comps = ['Comp A', 'Comp B', 'Comp C', 'Comp D', 'Comp E'];
  const augments = ['Aug 1', 'Aug 2', 'Aug 3', 'Aug 4', 'Aug 5', 'Aug 6', 'Aug 7', 'Aug 8', 'Aug 9', 'Aug 10'];

  for (let i = 0; i < count; i++) {
    matches.push({
      matchId: `match-${i}`,
      placement: (i % 8) + 1,
      level: 8,
      date: new Date(),
      gameLength: 1800,
      gameType: 'Ranked',
      units: [],
      augments: [augments[i % 10], augments[(i + 1) % 10], augments[(i + 2) % 10]],
      traits: [],
      comp: comps[i % 5],
    });
  }
  return matches;
}

describe('playerStatsService', () => {
  it('correctly calculates stats for a small number of matches', () => {
    const matches: Match[] = [
      { matchId: '1', placement: 1, level: 8, date: new Date(), gameLength: 1800, gameType: 'Ranked', units: [], augments: ['A1', 'A2'], traits: [], comp: 'Comp A' },
      { matchId: '2', placement: 5, level: 7, date: new Date(), gameLength: 1700, gameType: 'Ranked', units: [], augments: ['A1', 'A3'], traits: [], comp: 'Comp B' },
      { matchId: '3', placement: 3, level: 9, date: new Date(), gameLength: 2000, gameType: 'Ranked', units: [], augments: ['A2', 'A4'], traits: [], comp: 'Comp A' },
    ];

    const stats = calculatePlayerStats(matches);

    expect(stats.totalMatches).toBe(3);
    expect(stats.top4Count).toBe(2);
    expect(stats.winCount).toBe(1);
    expect(stats.avgPlacement).toBe(3);
    expect(stats.avgLevel).toBe(8);
    expect(stats.mostPlayedComps).toContainEqual({ comp: 'Comp A', count: 2, top4Rate: 100 });
    expect(stats.winRateByComp['Comp A']).toBe(50);
  });

  it('performs well with a large number of matches', () => {
    const count = 50000;
    const matches = generateMatches(count);

    const start = performance.now();
    const stats = calculatePlayerStats(matches);
    const end = performance.now();

    console.log(`Calculation for ${count} matches took ${end - start}ms`);

    expect(stats.totalMatches).toBe(count);
    expect(stats.placements.length).toBe(count);
  });
});
