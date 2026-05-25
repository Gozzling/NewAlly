import type { Unit } from '@/data/units'
import { unitMatchKey } from '@/utils/unitDisplay'

/** Team Builder player board size (4 hex rows: 7 + 6 + 7 + 6). */
export const TEAM_BUILDER_BOARD_LEN = 26

/** Row 0 = back (carries), row 3 = front (tanks). Index order matches TeamBuilder hex layout. */
const ROW_INDICES: readonly number[][] = [
  [0, 1, 2, 3, 4, 5, 6],
  [7, 8, 9, 10, 11, 12],
  [13, 14, 15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24, 25],
]

/** Center-first slot order within back rows (y 0–1). */
const BACK_SLOT_ORDER = [
  ...centerOut(ROW_INDICES[0]),
  ...centerOut(ROW_INDICES[1]),
]

/** Center-first slot order within front rows (y 2–3). */
const FRONT_SLOT_ORDER = [
  ...centerOut(ROW_INDICES[3]),
  ...centerOut(ROW_INDICES[2]),
]

function centerOut(indices: number[]): number[] {
  if (indices.length === 0) return []
  const mid = Math.floor(indices.length / 2)
  const out: number[] = [indices[mid]]
  for (let d = 1; d < indices.length; d++) {
    if (mid - d >= 0) out.push(indices[mid - d])
    if (mid + d < indices.length) out.push(indices[mid + d])
  }
  return out
}

const FRONT_TRAIT = /bastion|bruiser|warden|juggernaut|defender|guardian|vanguard|protector/i
const BACK_TRAIT = /sniper|gunner|arcanist|invoker|longshot|rapidfire|reaper|slayer|caster|sorcerer|executioner/i

type RosterUnit = Pick<Unit, 'name' | 'stats' | 'traits'>

function resolveRosterUnit(name: string, roster: readonly RosterUnit[]): RosterUnit | undefined {
  const key = unitMatchKey(name)
  return roster.find((u) => unitMatchKey(u.name) === key)
}

function isCarry(name: string, carryKeys: Set<string>): boolean {
  return carryKeys.has(unitMatchKey(name))
}

function isFrontline(unit: RosterUnit, name: string, carryKeys: Set<string>): boolean {
  if (isCarry(name, carryKeys)) return false
  if (unit.stats.range <= 1) return true
  if (unit.stats.range >= 4) return false
  if (unit.traits.some((t) => FRONT_TRAIT.test(t))) return true
  if (unit.traits.some((t) => BACK_TRAIT.test(t))) return false
  return unit.stats.range <= 2
}

/**
 * Place comp units on the Team Builder hex grid: tanks front, carries/backline rear.
 * Unknown units fill remaining slots back-to-front.
 */
export function placeUnitsOnTeamBoard(
  unitNames: string[],
  roster: readonly RosterUnit[],
  options?: { carryNames?: string[]; boardLen?: number },
): (string | null)[] {
  const boardLen = options?.boardLen ?? TEAM_BUILDER_BOARD_LEN
  const board: (string | null)[] = Array(boardLen).fill(null)
  const carryKeys = new Set((options?.carryNames ?? []).map(unitMatchKey))

  const unique: string[] = []
  const seen = new Set<string>()
  for (const name of unitNames) {
    const key = unitMatchKey(name)
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(name)
    if (unique.length >= 10) break
  }

  const front: string[] = []
  const back: string[] = []

  for (const name of unique) {
    const data = resolveRosterUnit(name, roster)
    if (!data || isCarry(name, carryKeys)) {
      back.push(name)
      continue
    }
    if (isFrontline(data, name, carryKeys)) front.push(name)
    else back.push(name)
  }

  // Carries first in back row centers, then other backline, then frontline.
  const carryFirst = [
    ...unique.filter((n) => isCarry(n, carryKeys)),
    ...back.filter((n) => !isCarry(n, carryKeys)),
  ]

  const used = new Set<string>()
  const placeInOrder = (names: string[], slots: number[]) => {
    let slotIdx = 0
    for (const name of names) {
      const key = unitMatchKey(name)
      if (used.has(key)) continue
      while (slotIdx < slots.length && board[slots[slotIdx]] != null) slotIdx++
      if (slotIdx >= slots.length) break
      board[slots[slotIdx]] = name
      used.add(key)
      slotIdx++
    }
  }

  placeInOrder(carryFirst, BACK_SLOT_ORDER.filter((i) => i < boardLen))
  placeInOrder(front.filter((n) => !used.has(unitMatchKey(n))), FRONT_SLOT_ORDER.filter((i) => i < boardLen))

  // Any leftovers (missing roster data) — next open slot back to front.
  for (const name of unique) {
    const key = unitMatchKey(name)
    if (used.has(key)) continue
    const slot = [...BACK_SLOT_ORDER, ...FRONT_SLOT_ORDER].find(
      (i) => i < boardLen && board[i] == null,
    )
    if (slot == null) break
    board[slot] = name
    used.add(key)
  }

  return board
}
