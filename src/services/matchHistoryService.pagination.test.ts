import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MatchDetail } from '@/types/riot'
import {
  clearAllMatchHistoryCache,
  fetchEnrichedPlayerMatchHistoryPage,
  InvalidPlayerError,
} from './matchHistoryService'

const riotMocks = vi.hoisted(() => ({
  fetchMatchIds: vi.fn(),
  fetchMatchDetail: vi.fn(),
}))

vi.mock('./riotApiClient', () => ({
  fetchMatchIds: riotMocks.fetchMatchIds,
  fetchMatchDetail: riotMocks.fetchMatchDetail,
  regionToMatchRegion: () => 'americas',
  RiotApiError: class RiotApiError extends Error {
    code: string
    constructor(message: string, code: string) {
      super(message)
      this.name = 'RiotApiError'
      this.code = code
    }
  },
}))

const PUUID = 'player-puuid'

function matchDetail(matchId: string): MatchDetail {
  return {
    metadata: {
      data_version: '1',
      match_id: matchId,
      participants: [PUUID],
    },
    info: {
      game_datetime: 1_700_000_000_000,
      game_length: 1800,
      game_version: 'test',
      queue_id: 1100,
      tft_game_type: 'standard',
      tft_set_number: 17,
      tft_set_core_name: 'TFTSet17',
      participants: [
        {
          puuid: PUUID,
          placement: 1,
          level: 8,
          last_round: 30,
          time_eliminated: 1800,
          companion: { content_ID: 'companion', skin_ID: 1, species: 'sprite' },
          traits: [],
          units: [],
          augments: [],
        },
      ],
    },
  }
}

describe('fetchEnrichedPlayerMatchHistoryPage', () => {
  beforeEach(() => {
    clearAllMatchHistoryCache()
    riotMocks.fetchMatchIds.mockReset()
    riotMocks.fetchMatchDetail.mockReset()
  })

  it('keeps pagination open when a full ID page has failed match details', async () => {
    riotMocks.fetchMatchIds.mockResolvedValue(['match-1', 'match-2', 'match-3'])
    riotMocks.fetchMatchDetail.mockImplementation((matchId: string) => {
      if (matchId === 'match-2') {
        return Promise.reject(new InvalidPlayerError('detail unavailable'))
      }
      return Promise.resolve(matchDetail(matchId))
    })

    const page = await fetchEnrichedPlayerMatchHistoryPage(
      PUUID,
      'na1',
      3,
      0,
      () => {},
      { forceRefresh: true },
    )

    expect(page.matches.map((entry) => entry.match.id)).toEqual(['match-1', 'match-3'])
    expect(page.matchIdCount).toBe(3)
    expect(page.failedDetailCount).toBe(1)
    expect(page.hasMore).toBe(true)
  })
})
