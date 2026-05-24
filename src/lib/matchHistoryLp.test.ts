import { describe, expect, it } from 'vitest'
import { TFT_RANKED_QUEUE_ID } from '@/domain/normalize/riotLpChange'
import { estimatePlacementLpDelta, resolveMatchLpChange } from './matchHistoryLp'

describe('resolveMatchLpChange', () => {
  it('uses Riot LP change when present', () => {
    expect(
      resolveMatchLpChange({ lpChange: -28, queueId: TFT_RANKED_QUEUE_ID }, 6),
    ).toBe(-28)
  })

  it('falls back to placement estimates when ranked LP data is absent', () => {
    expect(
      resolveMatchLpChange({ lpChange: null, queueId: TFT_RANKED_QUEUE_ID }, 1),
    ).toBe(100)
  })

  it('falls back to placement estimates for legacy cached matches with unknown queue', () => {
    expect(
      resolveMatchLpChange({ lpChange: null, queueId: null }, 8),
    ).toBe(-95)
  })

  it('does not fabricate LP changes for known non-ranked queues', () => {
    expect(resolveMatchLpChange({ lpChange: null, queueId: 1090 }, 1)).toBeNull()
  })
})

describe('estimatePlacementLpDelta', () => {
  it('returns the legacy placement estimate table', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].map(estimatePlacementLpDelta)).toEqual([
      100,
      80,
      64,
      50,
      -25,
      -50,
      -75,
      -95,
    ])
  })
})
