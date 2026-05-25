/** Restorable desktop shell state when navigating across pages via in-app links. */
export type DesktopNavSnapshot = {
  page: string
  selectedUnitId: string | null
  selectedItemName: string | null
  selectedAugmentName: string | null
  selectedTraitName: string | null
  matchHistorySummonerPrefill: string | null
  matchHistoryExpandedMatchId: string | null
  unitQuery: string
  unitCostFilter: number | 'all'
  unitTierFilter: string
  itemQuery: string
  itemTagFilter: string
  itemTierFilter: string
  synergyQuery: string
  synergyTypeFilter: string
  augmentQuery: string
  augmentTierFilter: string
  augmentTagFilter: string
}

export function desktopPageLabel(
  pageId: string,
  tabs: readonly { id: string; label: string }[],
): string {
  const hit = tabs.find((t) => t.id === pageId)
  if (hit) return hit.label
  return pageId
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}
