export function CompFilters({ tier, setTier }: { tier: string; setTier: (t: string) => void }) {
  const tiers = ['All', 'S', 'A', 'B', 'C', 'D'];
  return (
    <aside className="flex-shrink-0 w-64 p-4 bg-ally-card border-r border-ally-border" style={{
        zIndex: 1,
        position: 'relative',
        animation: 'sidebarEnter 0.3s cubic-bezier(0.25, 1, 0.5, 1) 0.1s both',
      }}>
      {/* Tier Filter */}
      <div>
        <div className="text-xs text-ally-muted uppercase tracking-wider mb-2 mt-4" >
          Tier
        </div>
        <div className="flex flex-wrap gap-2">
          {tiers.map((t) => (
<button
                  key={t}
                  onClick={() => setTier(t)}
                  className={`px-2 py-1 rounded text-xs transition-colors cursor-pointer ${tier === t ? 'bg-ally-accent/10 border border-ally-accent text-ally-accent' : 'bg-transparent border border-ally-border text-ally-muted'}`}
                >
              {t}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

