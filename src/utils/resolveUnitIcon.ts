import fallbackSeedJson from '@/data/fallback-seed.json'
import type { Unit } from '@/data/units'
import type { FallbackSeed } from '@/types/fallbackSeed'
import { normalizeCdragonPath } from '@/utils/tftAssetPath'
import { isPlayableRosterUnit } from '@/lib/unitRosterFilter'
import { encodePublicIconFilename } from '@/utils/publicAssetUrl'

export type RosterUnitIconSource = Pick<Unit, 'name' | 'apiName' | 'iconUrl' | 'id'>

const FALLBACK_SEED = fallbackSeedJson as unknown as FallbackSeed

function unitMatchKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function normalizeChampionId(rawId: string): string {
  if (!rawId.startsWith('TFT')) return rawId
  return rawId.split('_').at(-1) ?? rawId
}

const ICON_SLUG_BY_MATCH_KEY: Record<string, string> = {
  kaisa: 'Kaisa',
  chogath: 'ChoGath',
  belveth: 'Belveth',
  reksai: 'RekSai',
}

function localUnitIconUrl(displayName: string): string {
  const key = unitMatchKey(displayName)
  const fileBase = ICON_SLUG_BY_MATCH_KEY[key] ?? displayName.replace(/['\u2019\u0060\u00B4]/g, '').replace(/\s+/g, '')
  return `/unit-icons/${encodePublicIconFilename(fileBase)}.png`
}

const seedByMatchKey = new Map(
  FALLBACK_SEED.champions.map((c) => [unitMatchKey(c.name), c] as const),
)

const seedByApiName = new Map(
  FALLBACK_SEED.champions
    .filter((c): c is typeof c & { apiName: string } => Boolean(c.apiName))
    .map((c) => [c.apiName, c] as const),
)

function seedIconForUnit(unit: Pick<Unit, 'name' | 'apiName' | 'id'>): string | undefined {
  if (unit.apiName) {
    const hit = seedByApiName.get(unit.apiName)
    if (hit?.iconUrl) return hit.iconUrl
  }
  const hit = seedByMatchKey.get(unitMatchKey(unit.name))
  return hit?.iconUrl
}

/** HUD square path heuristic when seed/CDN row omitted iconUrl (e.g. stale IndexedDB cache). */
function iconUrlFromApiName(apiName: string): string | undefined {
  const m = /^TFT(\d+)_/i.exec(apiName)
  if (!m) return undefined
  const setNum = m[1]
  const path = `ASSETS/Characters/${apiName}/HUD/${apiName}_Square.TFT_Set${setNum}.tex`
  return normalizeCdragonPath(path)
}

/** Best portrait URL for a roster unit (CDN png → seed → HUD heuristic → local / Data Dragon). */
export function resolveUnitIconUrl(
  unit: Pick<Unit, 'name' | 'apiName' | 'iconUrl' | 'id'>,
): string {
  const direct = normalizeCdragonPath(unit.iconUrl)
  if (direct) return direct

  const fromSeed = normalizeCdragonPath(seedIconForUnit(unit))
  if (fromSeed) return fromSeed

  if (unit.apiName) {
    const built = iconUrlFromApiName(unit.apiName)
    if (built) return built
  }

  return localUnitIconUrl(unit.name)
}

export function filterPlayableChampions<T extends Unit>(champions: T[]): T[] {
  return champions.filter((c) => isPlayableRosterUnit(c.apiName ?? c.id, c.name))
}

export function enrichChampionIcons<T extends Unit>(champions: T[]): T[] {
  return filterPlayableChampions(champions).map((c) => {
    const iconUrl = resolveUnitIconUrl(c)
    return iconUrl === c.iconUrl ? c : { ...c, iconUrl }
  })
}

/** Same lookup keys as Unit Guide — map display / api / id names to roster rows. */
export function buildRosterUnitIconIndex(
  units: readonly RosterUnitIconSource[],
): Map<string, RosterUnitIconSource> {
  const map = new Map<string, RosterUnitIconSource>()
  for (const unit of units) {
    map.set(unitMatchKey(unit.name), unit)
    map.set(unitMatchKey(unit.id), unit)
    if (unit.apiName) {
      map.set(unitMatchKey(unit.apiName), unit)
      map.set(unitMatchKey(normalizeChampionId(unit.apiName)), unit)
    }
  }
  return map
}

/** Resolve a match-history unit name through the live roster (Units page path). */
export function resolveRosterUnitIconUrl(
  displayName: string,
  index: Map<string, RosterUnitIconSource>,
): string {
  const hit =
    index.get(unitMatchKey(displayName))
    ?? index.get(unitMatchKey(normalizeChampionId(displayName)))
  if (hit) {
    return resolveUnitIconUrl(hit)
  }
  return resolveUnitIconUrl({ name: displayName, id: displayName })
}
