import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MatchDetail, MatchRegion } from '@/types/riot'

const { fetchMatchIdsMock, fetchMatchDetailMock } = vi.hoisted(() => ({
  fetchMatchIdsMock: vi.fn(),
  fetchMatchDetailMock: vi.fn(),
}))

vi.mock('./riotApiClient', () => {
  class RiotApiError extends Error {
    constructor(
      message: string,
      public code: string,
    ) {
      super(message)
      this.name = 'RiotApiError'
    }
  }

  return {
    fetchMatchIds: fetchMatchIdsMock,
    fetchMatchDetail: fetchMatchDetailMock,
    regionToMatchRegion: vi.fn((_region: string): MatchRegion => 'americas'),
    RiotApiError,
  }
})

import { fetchPlayerMatchHistoryForSet } from './matchHistoryService'

const PUUID = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghi'

function matchDetail(matchId: string, setNumber: number, placement = 2): MatchDetail {
  return {
    metadata: {
      data_version: '5',
      match_id: matchId,
      participants: [PUUID],
    },
    info: {
      game_datetime: 1_700_000_000_000,
      game_length: 1800,
      game_version: 'Version 17.1',
      queue_id: 1100,
      tft_game_type: 'standard',
      tft_set_number: setNumber,
      tft_set_core_name: `TFTSet${setNumber}`,
      participants: [
        {
          puuid: PUUID,
          placement,
          level: 8,
          last_round: 30,
          time_eliminated: 1800,
          companion: {
            content_ID: 'companion',
            skin_ID: 1,
            species: 'sprite',
          },
          traits: [
            {
              name: `TFT${setNumber}_Strategist`,
              num_units: 2,
              style: 1,
              tier_current: 1,
              tier_total: 3,
            },
          ],
          units: [
            {
              character_id: `TFT${setNumber}_TestUnit`,
              itemNames: [],
              name: 'Test Unit',
              rarity: 1,
              tier: 2,
            },
          ],
          augments: [`TFT${setNumber}_Augment_Test`],
        },
      ],
    },
  }
}

describe('fetchPlayerMatchHistoryForSet', () => {
  beforeEach(() => {
    fetchMatchIdsMock.mockReset()
    fetchMatchDetailMock.mockReset()
  })

  it('keeps Riot tft_set_number so set-scoped history includes current-set matches', async () => {
    fetchMatchIdsMock.mockResolvedValue(['NA1_123'])
    fetchMatchDetailMock.mockResolvedValue(matchDetail('NA1_123', 17))

    const matches = await fetchPlayerMatchHistoryForSet(
      PUUID,
      'na1',
      17,
      undefined,
      { pageSize: 1, maxPages: 1 },
    )

    expect(matches).toHaveLength(1)
    expect(matches[0]).toMatchObject({
      matchId: 'NA1_123',
      placement: 2,
      setNumber: 17,
    })
    expect(fetchMatchIdsMock).toHaveBeenCalledWith(
      PUUID,
      'na1',
      'americas',
      1,
      0,
      expect.any(Function),
    )
  })
})
