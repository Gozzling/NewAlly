import { afterEach, describe, expect, it, vi } from 'vitest'
import type { EnrichedMatch } from '@ally/shared-types'
import { setCache, ONE_DAY } from './storageService'

const riotMocks = vi.hoisted(() => ({
  fetchMatchIds: vi.fn(),
  fetchMatchDetail: vi.fn(),
}))

vi.mock('./riotApiClient', () => {
  class RiotApiError extends Error {
    constructor(
      message: string,
      public code = 'API_ERROR',
    ) {
      super(message)
      this.name = 'RiotApiError'
    }
  }

  return {
    fetchMatchIds: riotMocks.fetchMatchIds,
    fetchMatchDetail: riotMocks.fetchMatchDetail,
    regionToMatchRegion: () => 'americas',
    RiotApiError,
  }
})

import {
  clearAllMatchHistoryCache,
  fetchEnrichedPlayerMatchHistory,
  getCachedEnrichedMatchHistory,
  MatchHistoryError,
} from './matchHistoryService'

const PUUID = 'test-puuid-123'
const REGION = 'na1' as const

const cachedHistory: EnrichedMatch[] = [
  {
    match: {
      id: 'cached-match',
      source: 'riot_api',
      placement: 1,
      level: 9,
      playedAt: 1_700_000_000_000,
      gameLengthSec: 1800,
      gameType: 'standard',
      compLabel: null,
      summonerName: null,
      region: null,
      units: [],
      augments: [],
      traits: [],
      queueId: 1100,
      lpChange: 42,
    },
    validation: {
      valid: true,
      completeness: 100,
      issues: [],
    },
  },
]

afterEach(() => {
  clearAllMatchHistoryCache()
  vi.clearAllMocks()
})

describe('enriched match history cache safety', () => {
  it('preserves existing enriched cache when a forced refresh fails before loading IDs', async () => {
    setCache(`history-enriched:${REGION}:${PUUID}:20:0`, cachedHistory, ONE_DAY)
    riotMocks.fetchMatchIds.mockRejectedValueOnce(
      new MatchHistoryError('network down', 'NETWORK_ERROR', false),
    )

    await expect(
      fetchEnrichedPlayerMatchHistory(
        PUUID,
        REGION,
        20,
        0,
        undefined,
        { forceRefresh: true },
      ),
    ).rejects.toThrow('network down')

    expect(getCachedEnrichedMatchHistory(PUUID, REGION, 20, 0)).toEqual(cachedHistory)
  })
})
