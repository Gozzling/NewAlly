import type { Augment } from '@/data/augments'
import { ITEM_GUIDE_ENTRIES, type ItemGuideEntry } from '@/data/itemGuideCatalog'
import itemGuideCdnIconUrls from '@/data/itemGuideCdnIconUrls.json'
import type { Synergy } from '@/data/synergies'
import type { Unit } from '@/data/units'
import type { GameDataState } from '@/store/useAppStore'
import type { FallbackSeed } from '@/types/fallbackSeed'
import { resolveUnitIconUrl } from '@/utils/resolveUnitIcon'
import type {
  TFTDataCatalog,
  TFTItemCategory,
  TFTStaticAugment,
  TFTStaticItem,
  TFTStaticTrait,
  TFTStaticUnit,
} from '@/types/tftStaticData'

function normKey(value: string): string {
  return value.trim().toLowerCase()
}

function indexByApiName<T extends { apiName: string }>(rows: T[]): Map<string, T> {
  const map = new Map<string, T>()
  for (const row of rows) {
    map.set(row.apiName, row)
    map.set(normKey(row.apiName), row)
  }
  return map
}

function indexItemsByName(items: TFTStaticItem[]): Map<string, TFTStaticItem> {
  const map = new Map<string, TFTStaticItem>()
  for (const item of items) {
    const key = normKey(item.name)
    if (!map.has(key)) map.set(key, item)
  }
  return map
}

function indexByName<T extends { name: string }>(rows: T[]): Map<string, T> {
  const map = new Map<string, T>()
  for (const row of rows) {
    const key = normKey(row.name)
    if (!map.has(key)) map.set(key, row)
  }
  return map
}

function unitApiName(unit: Unit, setNumber: number, seedUnit?: TFTStaticUnit): string {
  const explicit = unit.apiName?.trim()
  if (explicit) return explicit
  if (seedUnit?.apiName) return seedUnit.apiName
  if (unit.id.startsWith('TFT')) return unit.id
  const core = unit.id.replace(/^u_/, '').replace(/_/g, '')
  const pascal = core.replace(/\b\w/g, (c) => c.toUpperCase())
  return `TFT${setNumber}_${pascal}`
}

function unitToStatic(unit: Unit, setNumber: number, seedUnit?: TFTStaticUnit): TFTStaticUnit {
  const apiName = unitApiName(unit, setNumber, seedUnit)
  return {
    apiName,
    name: unit.name,
    description: unit.ability.description,
    cost: unit.cost,
    traits: unit.traits,
    ability: {
      name: unit.ability.name,
      description: unit.ability.description,
      iconPath: null,
      iconUrl: unit.iconUrl ?? null,
    },
    stats: {
      armor: unit.stats.armor,
      attackSpeed: unit.stats.atkSpeed,
      critChance: 0.25,
      critMultiplier: 1.4,
      damage: unit.stats.ad,
      hp: unit.stats.hp,
      initialMana: 0,
      magicResist: unit.stats.mr,
      mana: 0,
      range: unit.stats.range,
    },
    role: null,
    iconPath: seedUnit?.iconPath ?? null,
    iconUrl: resolveUnitIconUrl(unit),
  }
}

function traitToStatic(trait: Synergy, setNumber: number, seedTrait?: TFTStaticTrait): TFTStaticTrait {
  const apiName = seedTrait?.apiName ?? `TFT${setNumber}_${trait.name.replace(/[^a-zA-Z0-9]/g, '')}`
  return {
    apiName,
    name: trait.name,
    description: trait.description,
    iconPath: seedTrait?.iconPath ?? null,
    iconUrl: trait.iconUrl ?? seedTrait?.iconUrl ?? null,
    thresholds: trait.thresholds.map((t) => ({
      minUnits: t.count,
      maxUnits: null,
      style: null,
      variables: {},
    })),
  }
}

function augmentToStatic(aug: Augment): TFTStaticAugment {
  const apiName = aug.apiName ?? aug.id
  return {
    apiName,
    name: aug.name,
    description: aug.description,
    rawDescription: aug.rawDescription ?? aug.description,
    tier: aug.tier,
    associatedTraits: aug.synergies ?? [],
    effects: aug.effects ?? {},
    iconPath: null,
    iconUrl: aug.iconUrl ?? null,
  }
}

function guideItemCategory(item: ItemGuideEntry): TFTItemCategory {
  if (item.category === 'artifact') return 'artifact'
  if (item.tags.some((t) => t.toLowerCase() === 'radiant')) return 'radiant'
  if (item.tags.some((t) => t.toLowerCase() === 'component')) return 'component'
  return 'finished'
}

function itemToStatic(item: ItemGuideEntry): TFTStaticItem {
  const apiName =
    item.apiName?.trim() || `TFTItem_${item.name.replace(/[^a-zA-Z0-9]/g, '')}`
  return {
    apiName,
    name: item.name,
    description: item.effect,
    composition: [],
    from: null,
    tags: item.tags,
    unique: false,
    associatedTraits: [],
    category: guideItemCategory(item),
    iconPath: null,
    iconUrl: item.iconUrl ?? null,
  }
}

/** Seed catalog is complete; CDN set-list items only overlay fresh icons / text. */
function mergeSeedItemsWithCdnOverlay(
  seedItems: TFTStaticItem[],
  cdnItems: ItemGuideEntry[],
): TFTStaticItem[] {
  const cdnByName = new Map<string, ItemGuideEntry>()
  for (const item of cdnItems) {
    const key = normKey(item.name)
    if (!cdnByName.has(key)) cdnByName.set(key, item)
  }

  const seedNames = new Set(seedItems.map((item) => normKey(item.name)))
  const merged = seedItems.map((seed) => {
    const cdn = cdnByName.get(normKey(seed.name))
    if (!cdn) return seed
    return {
      ...seed,
      ...(cdn.iconUrl ? { iconUrl: cdn.iconUrl } : {}),
      ...(cdn.effect && cdn.effect !== seed.name ? { description: cdn.effect } : {}),
    }
  })

  for (const cdn of cdnItems) {
    if (seedNames.has(normKey(cdn.name))) continue
    merged.push(itemToStatic(cdn))
  }

  return merged
}

/** Hand-curated emblems / psionic / anima — not in parseItems() combat-item buckets. */
const SUPPLEMENT_GUIDE_CATEGORIES = new Set<ItemGuideEntry['category']>([
  'emblem',
  'psionic',
  'anima',
])

const CDN_GUIDE_ICONS = itemGuideCdnIconUrls as Record<string, string>

function curatedGuideToStatic(item: ItemGuideEntry): TFTStaticItem {
  return {
    apiName:
      item.apiName?.trim() || `TFTItem_${item.name.replace(/[^a-zA-Z0-9]/g, '')}`,
    name: item.name,
    description: item.effect,
    composition: item.components ?? [],
    from: null,
    tags: item.tags,
    unique: false,
    associatedTraits: [],
    category: guideItemCategory(item),
    iconPath: null,
    iconUrl: item.iconUrl ?? CDN_GUIDE_ICONS[item.name] ?? null,
  }
}

function mergeCuratedSupplements(items: TFTStaticItem[]): TFTStaticItem[] {
  const names = new Set(items.map((item) => normKey(item.name)))
  const extras = ITEM_GUIDE_ENTRIES.filter(
    (entry) =>
      SUPPLEMENT_GUIDE_CATEGORIES.has(entry.category) &&
      !names.has(normKey(entry.name)),
  ).map(curatedGuideToStatic)

  return extras.length > 0 ? [...items, ...extras] : items
}

function resolveCatalogItems(
  seedItems: TFTStaticItem[],
  cdnItems: ItemGuideEntry[],
  useCdnOverlay: boolean,
): TFTStaticItem[] {
  const base = useCdnOverlay
    ? mergeSeedItemsWithCdnOverlay(seedItems, cdnItems)
    : seedItems
  return mergeCuratedSupplements(base)
}

function hasRuntimeRows(gameData: GameDataState): boolean {
  return (
    (gameData.champions?.length ?? 0) > 0 ||
    (gameData.traits?.length ?? 0) > 0 ||
    (gameData.items?.length ?? 0) > 0 ||
    (gameData.augments?.length ?? 0) > 0
  )
}

function buildCatalog(
  meta: FallbackSeed['meta'],
  units: TFTStaticUnit[],
  traits: TFTStaticTrait[],
  items: TFTStaticItem[],
  augments: TFTStaticAugment[],
  godBoons: FallbackSeed['godBoons'],
): TFTDataCatalog {
  const unitByApi = indexByApiName(units)
  const traitByApi = indexByApiName(traits)
  const itemByApi = indexByApiName(items)
  const itemByName = indexItemsByName(items)
  const augmentByApi = indexByApiName(augments)
  const godBoonByApi = indexByApiName(godBoons)

  const itemsByCategory: Record<TFTItemCategory, TFTStaticItem[]> = {
    component: [],
    finished: [],
    radiant: [],
    artifact: [],
  }
  for (const item of items) {
    itemsByCategory[item.category].push(item)
  }

  return {
    meta,
    units,
    traits,
    items,
    itemsByCategory,
    augments,
    godBoons,
    getUnitByApiName: (apiName: string) =>
      unitByApi.get(apiName) ?? unitByApi.get(normKey(apiName)),
    getTraitByApiName: (apiName: string) =>
      traitByApi.get(apiName) ?? traitByApi.get(normKey(apiName)),
    getItemByIdOrApiName: (identifier: string | number) => {
      if (typeof identifier === 'number') {
        const asString = String(identifier)
        return itemByApi.get(asString) ?? itemByApi.get(normKey(asString))
      }
      const trimmed = identifier.trim()
      if (!trimmed) return undefined
      return (
        itemByApi.get(trimmed) ??
        itemByApi.get(normKey(trimmed)) ??
        itemByName.get(normKey(trimmed))
      )
    },
    getAugmentByApiName: (apiName: string) =>
      augmentByApi.get(apiName) ?? augmentByApi.get(normKey(apiName)),
    getGodBoonByApiName: (apiName: string) =>
      godBoonByApi.get(apiName) ?? godBoonByApi.get(normKey(apiName)),
  }
}

/** Unified catalog view from Zustand gameData (CDN or seed). */
export function catalogFromGameData(
  gameData: GameDataState,
  seed: FallbackSeed,
): TFTDataCatalog {
  if (!hasRuntimeRows(gameData)) {
    return buildCatalog(
      seed.meta,
      seed.catalog.units,
      seed.catalog.traits,
      resolveCatalogItems(seed.catalog.items, [], false),
      seed.catalog.augments,
      seed.godBoons,
    )
  }

  const setNumber = gameData.setNumber || seed.setNumber
  const seedUnitsByName = indexByName(seed.catalog.units)
  const seedTraitsByName = indexByName(seed.catalog.traits)
  const units = gameData.champions.map((u) => unitToStatic(u, setNumber, seedUnitsByName.get(normKey(u.name))))
  const traits = gameData.traits.map((t) => traitToStatic(t, setNumber, seedTraitsByName.get(normKey(t.name))))
  const items = resolveCatalogItems(seed.catalog.items, gameData.items, true)
  const augments = gameData.augments.map(augmentToStatic)

  return buildCatalog(seed.meta, units, traits, items, augments, seed.godBoons)
}
