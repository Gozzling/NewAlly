import { META_COMPS } from '@/data/metaComps'
import type { MetaComp } from '@/types/tft'

export const COMP_TIERS = ['S', 'A', 'B', 'C'] as const
export type CompTier = (typeof COMP_TIERS)[number]

export type EnrichedMetaComp = MetaComp & {
  tier: CompTier
  winRate: number
  pickRate: number
  top4Rate: number
  avgPlace: number
}

function stableHash(value: string): number {
  let h = 0
  for (let i = 0; i < value.length; i++) {
    h = (Math.imul(31, h) + value.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

/** Deterministic tier + placeholder stats (stable across renders until live meta API exists). */
export function enrichMetaComps(comps: MetaComp[]): EnrichedMetaComp[] {
  const tierOrder: CompTier[] = ['S', 'A', 'A', 'B', 'B', 'B', 'C', 'C', 'C', 'C']
  return comps.map((comp, index) => {
    const h = stableHash(comp.compName)
    return {
      ...comp,
      tier: tierOrder[index % tierOrder.length],
      winRate: 52 + (h % 13),
      pickRate: 6 + ((h >> 4) % 17),
      top4Rate: 44 + ((h >> 8) % 20),
      avgPlace: 3.5 + ((h >> 12) % 25) / 10,
    }
  })
}

export const ENRICHED_META_COMPS: EnrichedMetaComp[] = enrichMetaComps(META_COMPS)
