import { SectionHeader } from './SectionHeader';
import { FilterPill } from './FilterPill';

export function CompFilters({ tier, setTier }: { tier: string; setTier: (t: string) => void }) {
  const tiers = ['All', 'S', 'A', 'B', 'C', 'D'];
  return (
    <div className="flex-shrink-0 w-[200px] bg-ally-bg border-r border-ally-border p-4 z-[1] relative animate-ally-page-in">
      {/* Tier Filter */}
      <div className="mt-4">
        <SectionHeader label="Tier" variant="sidebar" />
        <div className="flex flex-wrap gap-2">
          {tiers.map((t) => (
            <FilterPill
              key={t}
              selected={tier === t}
              onClick={() => setTier(t)}
              aria-label={`Filter by ${t} Tier`}
            >
              {t}
            </FilterPill>
          ))}
        </div>
      </div>
    </div>
  );
}

