import { describe, expect, it } from 'vitest'
import { catalogFromGameData } from '@/lib/gameDataCatalog'
import { resolveTFTGameData } from '@/hooks/useTFTData'
import { FALLBACK_SEED } from '@/services/cdnDataService'
import type { GameDataState } from '@/store/useAppStore'

function gameData(overrides: Partial<GameDataState> = {}): GameDataState {
  return {
    setNumber: FALLBACK_SEED.setNumber,
    champions: [],
    traits: [],
    items: [],
    augments: [],
    isLoading: false,
    lastUpdated: 1,
    source: 'cdn',
    ...overrides,
  }
}

describe('catalogFromGameData', () => {
  it('preserves CDN champion apiNames instead of rebuilding them from ids', () => {
    const twistedFate = FALLBACK_SEED.champions.find((unit) => unit.name === 'Twisted Fate')
    expect(twistedFate?.apiName).toBe('TFT17_TwistedFate')

    const catalog = catalogFromGameData(
      gameData({ champions: twistedFate ? [twistedFate] : [] }),
      FALLBACK_SEED,
    )

    expect(catalog.units[0]?.apiName).toBe('TFT17_TwistedFate')
    expect(catalog.getUnitByApiName('TFT17_TwistedFate')?.name).toBe('Twisted Fate')
  })

  it('falls back per bucket when runtime gameData is partial', () => {
    const runtimeTrait = {
      id: 'syn_test',
      name: 'Runtime Trait',
      description: 'Runtime trait from CDN.',
      thresholds: [{ count: 2, effect: 'Bonus' }],
      bestUnits: [],
      bestComps: [],
      counters: [],
      type: 'hybrid' as const,
    }

    const partial = gameData({ traits: [runtimeTrait] })
    const catalog = catalogFromGameData(partial, FALLBACK_SEED)
    const runtime = resolveTFTGameData(partial)

    expect(catalog.units.length).toBe(FALLBACK_SEED.catalog.units.length)
    expect(catalog.items.length).toBe(FALLBACK_SEED.catalog.items.length)
    expect(catalog.augments.length).toBe(FALLBACK_SEED.catalog.augments.length)
    expect(catalog.traits.map((trait) => trait.name)).toEqual(['Runtime Trait'])

    expect(runtime.champions.length).toBe(FALLBACK_SEED.champions.length)
    expect(runtime.items.length).toBe(FALLBACK_SEED.items.length)
    expect(runtime.augments.length).toBe(FALLBACK_SEED.augments.length)
    expect(runtime.traits).toEqual([runtimeTrait])
  })
})
