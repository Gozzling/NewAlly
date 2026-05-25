import itemGuideCdnIconUrls from '@/data/itemGuideCdnIconUrls.json'
import { findGuideItem } from '@/data/itemGuideCatalog'
import { gameIconDisplayUrl } from '@/utils/cdIconDisplay'
import { itemIconUrl } from '@/utils/itemDisplay'
import { itemPortraitUrls } from '@/utils/iconResolver'
import { normalizeCdragonPath } from '@/utils/tftAssetPath'

const CDN_GUIDE_ICONS = itemGuideCdnIconUrls as Record<string, string>

export type GuideItemIconSource = {
  name: string
  apiName?: string
  iconUrl?: string | null
}

/** Disambiguate corrupted variants that share a display name with the base item. */
export function guideItemDisplayName(item: GuideItemIconSource): string {
  const api = item.apiName ?? ''
  if (/corrupted/i.test(api) && !/\bcorrupted\b/i.test(item.name)) {
    return `Corrupted ${item.name}`
  }
  return item.name
}

export function resolveGuideItemIconUrl(
  item: GuideItemIconSource,
  displayName?: string,
): string {
  const name = displayName ?? guideItemDisplayName(item)
  const curated = findGuideItem(name) ?? findGuideItem(item.name)
  const cdUrl =
    normalizeCdragonPath(item.iconUrl ?? undefined) ??
    curated?.iconUrl ??
    CDN_GUIDE_ICONS[name] ??
    CDN_GUIDE_ICONS[item.name]

  return gameIconDisplayUrl(cdUrl, itemIconUrl(name, curated?.iconSlug))
}

export function guideItemPortraitUrls(
  item: GuideItemIconSource,
  displayName?: string,
): string[] {
  const name = displayName ?? guideItemDisplayName(item)
  const curated = findGuideItem(name) ?? findGuideItem(item.name)
  const primary = resolveGuideItemIconUrl(item, name)
  return itemPortraitUrls(name, primary, curated?.iconSlug)
}
