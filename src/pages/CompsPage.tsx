import { useEffect, useState, useMemo } from 'react';
import { CompCard } from '@/components/CompCard';
import { CompFilters } from '@/components/CompFilters';
import { StatCard } from '@/components/StatCard';
import { Skeleton } from '@/components/Skeleton';
import { META_COMPS } from '@/data/metaComps';

/**
 * Comps page with loading skeleton placeholders.
 * Displays stat cards and a list of meta compositions.
 * While `loading` is true, all data-driven elements render skeletons.
 */
export function CompsPage({ compTierFilter, setCompTierFilter }: { compTierFilter: string; setCompTierFilter: (t: string) => void }) {
  // Simulated loading state – replace with real data fetching as needed
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  // Meta comps (sorted and tier‑annotated)
  const sortedMetaComps = useMemo(() => {
    return META_COMPS.map((comp, index) => {
      const tier = index < 2 ? 'S' : index < 6 ? 'A' : index < 8 ? 'B' : index < 9 ? 'C' : 'D';
      return { comp, tier };
    });
  }, []);

  // Dummy aggregated stats – replace with real calculation if desired
  const stats = useMemo(() => {
    const winRate = Math.round(50 + Math.random() * 20);
    const avgPlace = Math.round(1 + Math.random() * 9);
    const gamesPlayed = Math.round(20 + Math.random() * 30);
    const top4Rate = Math.round(40 + Math.random() * 20);
    return { winRate, avgPlace, gamesPlayed, top4Rate };
  }, []);

  return (
    <div className="flex gap-4">
      {/* Sidebar filter */}
      <CompFilters tier={compTierFilter} setTier={setCompTierFilter} />

      {/* Main content */}
      <div className="flex flex-col gap-4 flex-1 overflow-y-auto bg-ally-bg p-4">
        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {['Win Rate', 'Avg Placement', 'Games Played', 'Top 4 Rate'].map((label, i) => (
            <div key={label}>
              {loading ? (
                <div className="bg-ally-surface0 border border-ally-border rounded-xl p-4 shadow-card">
                  {/* Sub‑label skeleton */}
                  <Skeleton variant="rect" style={{ width: 80, height: 12, marginBottom: 4, borderRadius: 4 }} />
                  {/* Value skeleton */}
                  <Skeleton variant="rect" style={{ width: 60, height: 24, borderRadius: 4 }} />
                </div>
              ) : (
                <StatCard label={label} value={Object.values(stats)[i].toString()} />
              )}
            </div>
          ))}
        </div>

        {/* Meta Compositions */}
        <div className="text-xs uppercase tracking-widest text-ally-muted mb-4">Meta Comps</div>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((k) => (
              <Skeleton
                key={k}
                variant="rect"
                style={{ width: 420, height: 120, borderRadius: 8 }}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {sortedMetaComps
              .filter(({ tier }) => compTierFilter === 'All' || tier === compTierFilter)
              .map(({ comp, tier }) => (
                <CompCard
                  key={comp.compName}
                  comp={{
                    ...comp,
                    tier,
                    winRate: Math.round(50 + Math.random() * 20),
                    top4Rate: Math.round(40 + Math.random() * 20),
                    pickRate: Math.round(5 + Math.random() * 15),
                    avgPlace: Math.round(1 + Math.random() * 9),
                  }}
                />
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
