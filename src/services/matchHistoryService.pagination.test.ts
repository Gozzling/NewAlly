import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MatchDetail } from '@/types/riot'
import {
  clearAllMatchHistoryCache,
  fetchEnrichedPlayerMatchHistoryPage,
  fetchPlayerMatchHistoryForSet,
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

function matchDetail(matchId: string, setNumber = 17): MatchDetail {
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
      tft_set_number: setNumber,
      tft_set_core_name: `TFTSet${setNumber}`,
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

describe('fetchPlayerMatchHistoryForSet', () => {
  beforeEach(() => {
    clearAllMatchHistoryCache()
    riotMocks.fetchMatchIds.mockReset()
    riotMocks.fetchMatchDetail.mockReset()
  })

  it('uses Riot set metadata when filtering coach history to the current set', async () => {
    riotMocks.fetchMatchIds.mockResolvedValue(['set-17-match', 'set-16-match'])
    riotMocks.fetchMatchDetail.mockImplementation((matchId: string) =>
      Promise.resolve(matchDetail(matchId, matchId === 'set-17-match' ? 17 : 16)),
    )

    const matches = await fetchPlayerMatchHistoryForSet(
      PUUID,
      'na1',
      17,
      () => {},
      { pageSize: 2, maxPages: 1 },
    )

    expect(matches.map((match) => match.matchId)).toEqual(['set-17-match'])
    expect(matches[0].setNumber).toBe(17)
  })
})
