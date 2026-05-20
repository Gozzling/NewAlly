import { describe, expect, it } from 'vitest'
import { CURRENT_TFT_SET_NUMBER } from '@/meta/tftCurrentSet'
import { FALLBACK_SEED } from '@/services/cdnDataService'
import type { GameDataState } from '@/store/useAppStore'
import { catalogFromGameData } from './gameDataCatalog'

describe('catalogFromGameData', () => {
  it('uses the bundled seed when runtime data has no champions', () => {
    const partialRuntimeData: GameDataState = {
      setNumber: CURRENT_TFT_SET_NUMBER,
      champions: [],
      traits: [
        {
          id: 'syn_poisoned_runtime_trait',
          name: 'Poisoned Runtime Trait',
          description: 'Should not be used without a champion roster.',
          thresholds: [{ count: 2, effect: 'Test' }],
          bestUnits: [],
          bestComps: [],
          counters: [],
          type: 'hybrid',
        },
      ],
      items: [],
      augments: [],
      isLoading: false,
      lastUpdated: Date.now(),
      source: 'cdn',
    }

    const catalog = catalogFromGameData(partialRuntimeData, FALLBACK_SEED)

    expect(catalog.units.length).toBe(FALLBACK_SEED.catalog.units.length)
    expect(catalog.traits.some((trait) => trait.name === 'Poisoned Runtime Trait')).toBe(false)
  })
})
