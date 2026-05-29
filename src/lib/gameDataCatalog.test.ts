import { describe, expect, it } from 'vitest'
import FALLBACK_SEED from '@/data/fallback-seed.json'
import type { ItemGuideEntry } from '@/data/itemGuideCatalog'
import { catalogFromGameData } from '@/lib/gameDataCatalog'

type RuntimeGameData = Parameters<typeof catalogFromGameData>[0]

function runtimeGameData(items: ItemGuideEntry[]): RuntimeGameData {
  return {
    setNumber: 17,
    champions: [
      {
        id: 'u_aatrox',
        name: 'Aatrox',
        cost: 1,
        traits: [],
        ability: { name: '', description: '', damage: '' },
        stats: { hp: 0, ad: 0, ap: 0, armor: 0, mr: 0, atkSpeed: 0, range: 0 },
      },
    ],
    traits: [
      {
        id: 'syn_test',
        name: 'Test',
        description: 'x',
        thresholds: [{ count: 2, effect: 'y' }],
        bestUnits: [],
        bestComps: [],
        counters: [],
        type: 'hybrid',
      },
    ],
    items,
    augments: [],
    loadedAt: Date.now(),
    source: 'cdn',
  }
}

describe('catalogFromGameData item merge', () => {
  it('preserves canonical unit apiName from hydrated runtime rows', () => {
    const masterYi = FALLBACK_SEED.champions.find((unit) => unit.name === 'Master Yi')
    if (!masterYi?.apiName) throw new Error('Master Yi seed row missing')

    const catalog = catalogFromGameData(
      {
        ...runtimeGameData([]),
        champions: [masterYi],
        traits: [],
      },
      FALLBACK_SEED,
    )

    expect(catalog.units[0]?.apiName).toBe(masterYi.apiName)
    expect(catalog.getUnitByApiName(masterYi.apiName)?.name).toBe('Master Yi')
  })

  it('preserves seed trait apiName when runtime traits only include display names', () => {
    const nova = FALLBACK_SEED.traits.find((trait) => trait.name === 'N.O.V.A.')
    const seedNova = FALLBACK_SEED.catalog.traits.find((trait) => trait.name === 'N.O.V.A.')
    if (!nova || !seedNova) throw new Error('N.O.V.A. seed row missing')

    const catalog = catalogFromGameData(
      {
        ...runtimeGameData([]),
        champions: [],
        traits: [nova],
      },
      FALLBACK_SEED,
    )

    expect(catalog.traits[0]?.apiName).toBe(seedNova.apiName)
    expect(catalog.getTraitByApiName(seedNova.apiName)?.name).toBe('N.O.V.A.')
  })

  it('keeps full seed catalog when CDN returns a partial set-list', () => {
    const partialCdn: ItemGuideEntry[] = [
      {
        apiName: 'TFT_Item_InfinityEdge',
        name: 'Infinity Edge',
        category: 'core',
        stats: '',
        effect: 'CDN effect',
        components: null,
        tags: [],
        tier: 'B',
        bestOn: [],
        iconUrl: 'https://cdn.example/infinity-edge.png',
      },
    ]

    const catalog = catalogFromGameData(runtimeGameData(partialCdn), FALLBACK_SEED)

    expect(catalog.items.length).toBeGreaterThanOrEqual(FALLBACK_SEED.catalog.items.length)

    const infinity = catalog.getItemByIdOrApiName('Infinity Edge')
    expect(infinity?.iconUrl).toBe('https://cdn.example/infinity-edge.png')
    expect(infinity?.composition.length).toBeGreaterThan(0)
  })

  it('appends CDN-only items not present in seed', () => {
    const seedCount = FALLBACK_SEED.catalog.items.length
    const extra: ItemGuideEntry = {
      apiName: 'TFT_Item_OnlyOnCdn',
      name: 'Only On CDN',
      category: 'core',
      stats: '10 AD',
      effect: 'Unique CDN item',
      components: null,
      tags: ['offense'],
      tier: 'B',
      bestOn: [],
      iconUrl: 'https://cdn.example/only.png',
    }

    const catalog = catalogFromGameData(runtimeGameData([extra]), FALLBACK_SEED)
    expect(catalog.getItemByIdOrApiName('Only On CDN')?.apiName).toBe('TFT_Item_OnlyOnCdn')
    expect(catalog.items.length).toBeGreaterThan(seedCount)
  })

  it('includes curated emblems, psionic, and anima supplements', () => {
    const catalog = catalogFromGameData(
      {
        setNumber: 17,
        champions: [],
        traits: [],
        items: [],
        augments: [],
        loadedAt: Date.now(),
        source: 'seed',
      },
      FALLBACK_SEED,
    )

    expect(catalog.getItemByIdOrApiName('Brawler Emblem')?.name).toBe('Brawler Emblem')
    expect(catalog.getItemByIdOrApiName('Biomatter Preserver')?.name).toBe('Biomatter Preserver')
    expect(catalog.getItemByIdOrApiName('Animapocalypse')?.name).toBe('Animapocalypse')
    expect(catalog.items.length).toBeGreaterThan(FALLBACK_SEED.catalog.items.length)
  })
})
