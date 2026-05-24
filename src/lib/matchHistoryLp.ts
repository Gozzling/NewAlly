import type { CanonicalMatch } from '@ally/shared-types'
import { isRankedTftQueue } from '@/domain/normalize/riotLpChange'

type MatchLpFields = Pick<CanonicalMatch, 'lpChange' | 'queueId'>

export function estimatePlacementLpDelta(placement: number): number {
  switch (placement) {
    case 1: return 100
    case 2: return 80
    case 3: return 64
    case 4: return 50
    case 5: return -25
    case 6: return -50
    case 7: return -75
    case 8: return -95
    default: return 0
  }
}

export function resolveMatchLpChange(match: MatchLpFields, placement: number): number | null {
  if (typeof match.lpChange === 'number') return match.lpChange

  // Riot can omit skill_tree LP data; preserve the LP walk with the legacy estimate.
  if (isRankedTftQueue(match.queueId) || match.queueId == null) {
    return estimatePlacementLpDelta(placement)
  }

  return null
}
