import { describe, it, expect } from 'vitest'
import { placeUnitsOnTeamBoard, TEAM_BUILDER_BOARD_LEN } from '@/lib/compBoardPlacement'
import type { Unit } from '@/data/units'

function mockUnit(
  name: string,
  range: number,
  traits: string[] = [],
): Pick<Unit, 'name' | 'stats' | 'traits'> {
  return {
    name,
    traits,
    stats: { range, hp: 0, ad: 0, ap: 0, armor: 0, mr: 0, atkSpeed: 0 },
  }
}

/** y=0 back, y=3 front (matches TeamBuilder / buildGameStateFromBoard). */
function ROW_Y(board: (string | null)[], unitName: string): number {
  const idx = board.indexOf(unitName)
  if (idx < 0) return -1
  return Math.floor(idx / 7)
}

describe('placeUnitsOnTeamBoard', () => {
  const roster = [
    mockUnit('Leona', 1, ['Bastion']),
    mockUnit('Fiora', 1, ['Duelist']),
    mockUnit('Jhin', 4, ['Sniper']),
    mockUnit('Karma', 4, ['Invoker']),
  ]

  it('places tanks on front row and carries on back row', () => {
    const board = placeUnitsOnTeamBoard(
      ['Leona', 'Fiora', 'Jhin', 'Karma'],
      roster,
      { carryNames: ['Fiora', 'Jhin'] },
    )

    expect(board.filter(Boolean)).toHaveLength(4)
    expect(board).toContain('Leona')
    expect(board).toContain('Fiora')
    expect(board).toContain('Jhin')
    expect(board).toContain('Karma')
    expect(ROW_Y(board, 'Leona')).toBeGreaterThan(ROW_Y(board, 'Fiora'))
    expect(ROW_Y(board, 'Leona')).toBeGreaterThan(ROW_Y(board, 'Jhin'))
    expect(ROW_Y(board, 'Leona')).toBe(3)
    expect(ROW_Y(board, 'Fiora')).toBeLessThan(2)
  })

  it('returns empty board for no units', () => {
    const board = placeUnitsOnTeamBoard([], roster)
    expect(board).toHaveLength(TEAM_BUILDER_BOARD_LEN)
    expect(board.every((c) => c == null)).toBe(true)
  })
})
