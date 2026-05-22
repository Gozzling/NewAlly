import seedJson from './fallback-seed.json'
import { UNIT_CURATED_META } from './unitCuratedMeta'

/** Runtime champion row (CDN / seed shape). Curated tier/items/comps overlay in {@link UNIT_CURATED_META}. */
export interface Unit {
  id: string
  name: string
  cost: 1 | 2 | 3 | 4 | 5
  traits: string[]
  apiName?: string
  ability: { name: string; description: string; damage: string }
  stats: {
    hp: number
    ad: number
    ap: number
    armor: number
    mr: number
    atkSpeed: number
    range: number
  }
  bestItems: string[]
  bestComps: string[]
  tier: 'S' | 'A' | 'B' | 'C' | 'D'
  iconUrl?: string
}

type SeedChampion = (typeof seedJson)['champions'][number]
const seedChampions = seedJson.champions as SeedChampion[]

function clampCost(cost: number): Unit['cost'] {
  if (cost <= 1) return 1
  if (cost >= 5) return 5
  return cost as Unit['cost']
}

/** Set roster from fallback seed; guide metadata merged from {@link UNIT_CURATED_META}. */
export const UNITS: Unit[] = seedChampions.map((ch) => {
  const meta = UNIT_CURATED_META[ch.name]
  const stats = ch.stats
  return {
    id: ch.id,
    apiName: ch.apiName,
    name: ch.name,
    cost: clampCost(ch.cost),
    traits: ch.traits,
    ability: {
      name: ch.ability.name,
      description: ch.ability.description,
      damage: ch.ability.damage ?? '',
    },
    stats: {
      hp: stats.hp,
      ad: stats.ad,
      ap: stats.ap ?? 0,
      armor: stats.armor,
      mr: stats.mr,
      atkSpeed: stats.atkSpeed,
      range: stats.range,
    },
    tier: meta?.tier ?? (ch.tier as Unit['tier']) ?? 'B',
    bestItems: meta?.bestItems ?? ch.bestItems ?? [],
    bestComps: meta?.bestComps ?? ch.bestComps ?? [],
    iconUrl: ch.iconUrl,
  }
})
