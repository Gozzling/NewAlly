import { GuideFilterGroup } from '@/components/GuideFilterGroup'
import { FilterPill } from '@/components/FilterPill'
import { guideSearchInputStyle, guideSectionLabelStyle } from '@/lib/guideTokens'

const TIERS = ['All', 'S', 'A', 'B', 'C'] as const

export function CompFilters({
  tier,
  setTier,
  search,
  setSearch,
  resultCount,
}: {
  tier: string
  setTier: (t: string) => void
  search: string
  setSearch: (q: string) => void
  resultCount: number
}) {
  return (
    <>
      <label
        htmlFor="comp-search"
        style={{ ...guideSectionLabelStyle, marginTop: 0, display: 'block' }}
      >
        Search
      </label>
      <input
        id="comp-search"
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Comp or unit…"
        className="mb-4 focus-visible:ring-2 focus-visible:ring-ally-accent/40"
        style={guideSearchInputStyle}
      />

      <GuideFilterGroup label="Tier">
        {TIERS.map((t) => (
          <FilterPill key={t} selected={tier === t} onClick={() => setTier(t)}>
            {t}
          </FilterPill>
        ))}
      </GuideFilterGroup>

      <p
        className="mt-auto pt-6 font-display text-[10px] uppercase tracking-widest text-ally-muted"
      >
        <span className="text-ally-accent">{resultCount}</span> comp{resultCount === 1 ? '' : 's'}
      </p>
    </>
  )
}
