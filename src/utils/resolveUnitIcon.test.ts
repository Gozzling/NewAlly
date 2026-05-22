import { describe, expect, it } from 'vitest'
import type { Unit } from '@/data/units'
import { enrichChampionIcons, resolveUnitIconUrl } from './resolveUnitIcon'

describe('resolveUnitIconUrl', () => {
  it('uses seed icon when runtime row omitted iconUrl', () => {
    const url = resolveUnitIconUrl({ id: 'u_aatrox', name: 'Aatrox' })
    expect(url).toMatch(/tft17_aatrox.*\.png$/i)
    expect(url).not.toMatch(/\.tex$/i)
  })

  it('enriches champions missing iconUrl', () => {
    const [enriched] = enrichChampionIcons([{ id: 'u_jinx', name: 'Jinx' } as Unit])
    expect(enriched.iconUrl).toMatch(/\.png$/i)
  })
})
