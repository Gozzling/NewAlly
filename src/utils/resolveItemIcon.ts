import { normalizeItemId } from '@/shared/gameEngine'
import { gameIconDisplayUrl } from '@/utils/cdIconDisplay'
import { itemIconSlug, itemIconUrl } from '@/utils/itemDisplay'
import { unitMatchKey } from '@/utils/unitDisplay'

export type RosterItemIconSource = {
  name: string
  apiName?: string
  iconUrl?: string | null
}

export type ResolvedMatchItem = {
  guideName: string
  iconUrl: string
  fallbackIconUrl: string
}

const INDEX_SKIP_SEGMENTS = new Set(['tft', 'item', 'artifact', 'radiant', 'component', 'ornn'])

function apiNameIndexKeys(apiName: string): string[] {
  const keys = new Set<string>()
  keys.add(unitMatchKey(apiName))
  keys.add(unitMatchKey(normalizeItemId(apiName)))
  keys.add(unitMatchKey(itemIconSlug(apiName)))

  if (apiName.startsWith('TFT')) {
    for (const part of apiName.split('_')) {
      const segKey = unitMatchKey(part)
      if (part.length >= 3 && !INDEX_SKIP_SEGMENTS.has(segKey) && !/^tft\d+$/.test(segKey)) {
        keys.add(segKey)
      }
    }
  }

  return [...keys]
}

/** Same lookup keys as Items Guide — map display / api / id names to roster rows. */
export function buildRosterItemIconIndex(
  items: readonly RosterItemIconSource[],
): Map<string, RosterItemIconSource> {
  const map = new Map<string, RosterItemIconSource>()
  for (const item of items) {
    map.set(unitMatchKey(item.name), item)
    map.set(unitMatchKey(itemIconSlug(item.name)), item)
    if (item.apiName) {
      for (const key of apiNameIndexKeys(item.apiName)) {
        map.set(key, item)
      }
    }
  }
  return map
}

export function findRosterItemEntry(
  displayName: string,
  entries: readonly RosterItemIconSource[],
  index: Map<string, RosterItemIconSource>,
): RosterItemIconSource | null {
  const candidates = [
    displayName,
    normalizeItemId(displayName),
    itemIconSlug(displayName),
  ]

  for (const candidate of candidates) {
    const hit = index.get(unitMatchKey(candidate))
    if (hit) return hit
  }

  const needle = unitMatchKey(normalizeItemId(displayName))
  if (!needle) return null

  for (const item of entries) {
    if (!item.apiName) continue
    const apiKey = unitMatchKey(normalizeItemId(item.apiName))
    if (apiKey === needle || apiKey.endsWith(needle) || needle.endsWith(apiKey)) {
      return item
    }
  }

  return null
}

export function resolveRosterItemIconUrl(
  displayName: string,
  index: Map<string, RosterItemIconSource>,
  entries: readonly RosterItemIconSource[] = [],
): string {
  return resolveMatchItem(displayName, index, entries).iconUrl
}

export function resolveMatchItem(
  displayName: string,
  index: Map<string, RosterItemIconSource>,
  entries: readonly RosterItemIconSource[] = [],
): ResolvedMatchItem {
  const hit = findRosterItemEntry(displayName, entries, index)
  const guideName = hit?.name ?? displayName
  const fallbackIconUrl = itemIconUrl(guideName)
  const iconUrl = hit
    ? gameIconDisplayUrl(hit.iconUrl, fallbackIconUrl)
    : fallbackIconUrl

  return { guideName, iconUrl, fallbackIconUrl }
}
