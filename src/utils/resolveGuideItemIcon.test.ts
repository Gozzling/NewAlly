import { describe, expect, it } from 'vitest'
import { guideItemDisplayName, resolveGuideItemIconUrl } from '@/utils/resolveGuideItemIcon'

describe('resolveGuideItemIcon', () => {
  it('prefixes corrupted variants with Corrupted', () => {
    expect(
      guideItemDisplayName({ name: 'Deathblade', apiName: 'TFT_Item_CorruptedDeathblade' }),
    ).toBe('Corrupted Deathblade')
    expect(
      guideItemDisplayName({ name: 'Deathblade', apiName: 'TFT_Item_Deathblade' }),
    ).toBe('Deathblade')
  })

  it('resolves emblem icons from CDN guide map', () => {
    const url = resolveGuideItemIconUrl({
      name: 'Brawler Emblem',
      apiName: 'TFTItem_BrawlerEmblem',
    })
    expect(url).toContain('tft17_emblem_brawler')
  })
})
