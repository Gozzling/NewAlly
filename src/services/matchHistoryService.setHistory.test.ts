import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MatchDetail, RiotRegion } from '../types/riot'

const riotApiMocks = vi.hoisted(() => ({
  fetchMatchIds: vi.fn(),
  fetchMatchDetail: vi.fn(),
  regionToMatchRegion: vi.fn(() => 'americas'),
}))

vi.mock('./riotApiClient', () => ({
  fetchMatchIds: riotApiMocks.fetchMatchIds,
  fetchMatchDetail: riotApiMocks.fetchMatchDetail,
  regionToMatchRegion: riotApiMocks.regionToMatchRegion,
  RiotApiError: class RiotApiError extends Error {},
}))

import { fetchPlayerMatchHistoryForSet } from './matchHistoryService'

const PUUID = 'test-puuid'
const REGION: RiotRegion = 'na1'

function matchDetail(matchId: string, setNumber: number): MatchDetail {
  return {
    metadata: {
      data_version: '5',
      match_id: matchId,
      participants: [PUUID],
    },
    info: {
      game_datetime: Date.UTC(2026, 4, 29),
      game_length: 1800,
      game_version: 'Version 15.11',
      queue_id: 1100,
      tft_game_type: 'standard',
      tft_set_number: setNumber,
      tft_set_core_name: `TFTSet${setNumber}`,
      participants: [
        {
          puuid: PUUID,
          placement: 1,
          level: 9,
          last_round: 35,
          time_eliminated: 1800,
          companion: {
            content_ID: 'companion',
            skin_ID: 1,
            species: 'sprite',
          },
          traits: [],
          units: [],
          augments: [],
        },
      ],
    },
  }
}

describe('fetchPlayerMatchHistoryForSet', () => {
  beforeEach(() => {
    riotApiMocks.fetchMatchIds.mockReset()
    riotApiMocks.fetchMatchDetail.mockReset()
    riotApiMocks.regionToMatchRegion.mockClear()
  })

  it('keeps Riot tft_set_number so current-set matches are collected', async () => {
    riotApiMocks.fetchMatchIds.mockResolvedValueOnce(['NA1_1'])
    riotApiMocks.fetchMatchDetail.mockResolvedValueOnce(matchDetail('NA1_1', 17))

    const matches = await fetchPlayerMatchHistoryForSet(PUUID, REGION, 17, vi.fn(), {
      pageSize: 5,
      maxPages: 1,
    })

    expect(matches).toHaveLength(1)
    expect(matches[0]).toMatchObject({
      matchId: 'NA1_1',
      placement: 1,
      setNumber: 17,
    })
  })

  it('caps requested page size to the edge function match-id limit', async () => {
    riotApiMocks.fetchMatchIds.mockResolvedValueOnce(['NA1_1'])
    riotApiMocks.fetchMatchDetail.mockResolvedValueOnce(matchDetail('NA1_1', 17))

    await fetchPlayerMatchHistoryForSet(PUUID, REGION, 17, vi.fn(), {
      pageSize: 100,
      maxPages: 1,
    })

    expect(riotApiMocks.fetchMatchIds).toHaveBeenCalledWith(
      PUUID,
      REGION,
      'americas',
      50,
      0,
      expect.any(Function),
    )
  })
})
