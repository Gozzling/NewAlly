import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { subscribeToStateSnapshots } from '@/services/ipcService';
import {
  fetchPlayerCard,
  getActiveGame,
  getServerStatus,
} from '@/services/riotApiClient';
import { DesktopRightRail } from '@/components/shell/DesktopRightRail';

import { TeamBuilder } from '@/pages/TeamBuilder';
import { MatchHistory } from '@/pages/MatchHistory';
import { UnitGuide } from '@/pages/UnitGuide';
import { SynergyGuide } from '@/pages/SynergyGuide';
import { ItemsGuide } from '@/pages/ItemsGuide';
import { CompsPage } from '@/pages/CompsPage';
import { AugmentGuide } from '@/pages/AugmentGuide';
import { GodBoonsGuide } from '@/pages/GodBoonsGuide';
import { Settings } from '@/pages/Settings';
import { Footer } from '@/components/Footer';

import { ThemeProvider } from '@/components/ThemeProvider';
import { SearchInputWithSuggestions } from '@/components/SearchInputWithSuggestions';
import { useTypewriterPlaceholder } from '@/hooks/useTypewriterPlaceholder';
import { useTFTGameData } from '@/hooks/useTFTData';
import { ITEM_RECIPES } from '@/data/itemRecipes';
import { EXAMPLE_SUMMONERS } from '@/data/exampleSummoners';
import { PageBackBar } from '@/components/PageBackBar';
import {
  desktopPageLabel,
  type DesktopNavSnapshot,
} from '@/lib/desktopNavStack';
import type { SearchSuggestion } from '@/utils/searchSuggestions';
import { resolveCanonicalUnitName } from '@/utils/unitDisplay';

function getCurrentWindowId(): Promise<string> {
  return new Promise((resolve) => {
    overwolf.windows.getCurrentWindow((r: any) => {
      if (r.status === 'success') resolve(r.window.id);
    });
  });
}

const NAV_TAB_DEFINITIONS = [
  {
    id: 'in-game',
    label: 'In Game',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <line x1="6" y1="12" x2="10" y2="12" />
        <line x1="8" y1="10" x2="8" y2="14" />
        <line x1="15" y1="13" x2="15.01" y2="13" />
        <line x1="18" y1="11" x2="18.01" y2="11" />
        <rect x="2" y="6" width="20" height="12" rx="2" />
      </svg>
    ),
  },
  {
    id: 'comps',
    label: 'Comps',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },

  {
    id: 'items',
    label: 'Items',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
        <path d="M13 19l6-6" />
        <path d="M16 16l4 4" />
        <path d="M19 21l2-2" />
      </svg>
    ),
  },
  {
    id: 'units',
    label: 'Units',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    id: 'traits',
    label: 'Traits',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    id: 'augments',
    label: 'Augments',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    id: 'god-boons',
    label: 'God Boons',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m4.93 19.07 1.41-1.41" />
        <path d="m17.66 6.34 1.41-1.41" />
      </svg>
    ),
  },
  {
    id: 'team-builder',
    label: 'Team Builder',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="21" x2="9" y2="9" />
      </svg>
    ),
  },
  {
    id: 'match-history',
    label: 'Match History',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-5 h-5"
      >
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
];

const NAV_TABS = NAV_TAB_DEFINITIONS;

/* ─── In Game Page ─── */
function InGamePage() {
  const MOCK_PLAYERS = [
    {
      name: 'Gozling',
      tagline: 'Goz',
      rank: 'Platinum II',
      lp: 93,
      recentPlacements: [2, 4, 1],
      avgPlace: 3.8,
      predictedComp: 'N.O.V.A. Sniper',
      profileIconId: 4568,
    },
    {
      name: 'DoubleUp61',
      tagline: 'DU',
      rank: 'Diamond I',
      lp: 45,
      recentPlacements: [1, 3, 2],
      avgPlace: 2.1,
      predictedComp: 'Arcanist Academy',
      profileIconId: 3456,
    },
    {
      name: 'TFTMaster',
      tagline: 'TFT',
      rank: 'Master IV',
      lp: 12,
      recentPlacements: [1, 1, 2],
      avgPlace: 1.3,
      predictedComp: 'Fated Academy',
      profileIconId: 2345,
    },
    {
      name: 'SynergyKing',
      tagline: 'SK',
      rank: 'Emerald I',
      lp: 78,
      recentPlacements: [3, 2, 4],
      avgPlace: 3.2,
      predictedComp: 'Storyweaver',
      profileIconId: 5678,
    },
    {
      name: 'CompBuilder',
      tagline: 'CB',
      rank: 'Platinum I',
      lp: 56,
      recentPlacements: [4, 3, 2],
      avgPlace: 3.5,
      predictedComp: 'Behemoth',
      profileIconId: 6789,
    },
    {
      name: 'RankChaser',
      tagline: 'RC',
      rank: 'Diamond III',
      lp: 34,
      recentPlacements: [2, 1, 3],
      avgPlace: 2.4,
      predictedComp: 'Umbral',
      profileIconId: 7890,
    },
    {
      name: 'MetaSlave',
      tagline: 'MS',
      rank: 'Emerald II',
      lp: 67,
      recentPlacements: [3, 4, 2],
      avgPlace: 3.1,
      predictedComp: 'Inkshadow',
      profileIconId: 8901,
    },
    {
      name: 'LuckySeven',
      tagline: 'LS',
      rank: 'Platinum III',
      lp: 89,
      recentPlacements: [4, 2, 3],
      avgPlace: 3.6,
      predictedComp: 'Mythic',
      profileIconId: 9012,
    },
  ];

  const [searchName, setSearchName] = useState('');
  const ingameSummonerExamples = useMemo(() => [...EXAMPLE_SUMMONERS], []);
  const { placeholderAnimated: ingameSearchPlaceholder } =
    useTypewriterPlaceholder(ingameSummonerExamples, searchName.length > 0);
  const [region, setRegion] = useState('na1');
  const [loading, setLoading] = useState(false);
  const [gameFound, setGameFound] = useState(true);
  const [showingDemo, setShowingDemo] = useState(true);
  const [players, setPlayers] = useState(MOCK_PLAYERS);
  const [gameData, setGameData] = useState<any>(null);
  const [gameLength, setGameLength] = useState(0);

  const handleSearch = async () => {
    if (!searchName.trim()) return;

    setLoading(true);
    setShowingDemo(false);
    setGameFound(false);
    setGameData(null);
    setGameLength(0);

    try {
      // First fetch playerCard to get puuid
      const card = await fetchPlayerCard(searchName.trim(), region as any);

      // Then fetch active game
      const activeGame = await getActiveGame(card.puuid, region as any);

      if (!activeGame) {
        setGameFound(false);
        setLoading(false);
        return;
      }

      setGameData(activeGame);
      setGameFound(true);

      // Parse participants from active game
      const participants = (activeGame as any).participants || [];
      const parsedPlayers = participants.map((p: any) => ({
        name: p.summonerName || p.riotId || 'Unknown',
        tagline: '',
        rank: 'Fetching...',
        lp: 0,
        recentPlacements: [],
        avgPlace: 0,
        predictedComp: 'Loading...',
        profileIconId: p.profileIconId || 0,
        puuid: p.puuid,
      }));

      setPlayers(parsedPlayers);

      // Start game length timer
      const startTime = (activeGame as any).gameStartTime || Date.now();
      const initialLength = Math.floor((Date.now() - startTime) / 1000);
      setGameLength(initialLength);

      const timer = setInterval(() => {
        setGameLength(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);

      // Store timer ID for cleanup
      (window as any).gameTimer = timer;
    } catch (err) {
      console.error('[INGAME] Search error:', err);
      setGameFound(false);
    } finally {
      setLoading(false);
    }
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if ((window as any).gameTimer) {
        clearInterval((window as any).gameTimer);
      }
    };
  }, []);

  const getPlacementColor = (place: number) => {
    if (place === 1) return '#fbbf24';
    if (place <= 4) return '#4ade80';
    return '#ef4444';
  };

  const formatGameLength = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getGameMode = (queueId: number) => {
    const modes: Record<number, string> = {
      1090: 'Normal',
      1100: 'Ranked',
      1130: 'Hyper Roll',
      1160: 'Double Up',
    };
    return modes[queueId] || 'Unknown';
  };

  const displayPlayers = showingDemo ? MOCK_PLAYERS : players;

  return (
    <div style={{ padding: '16px' }}>
      {/* Game Metadata */}
      {gameData && !showingDemo && (
        <div
          style={{
            background: 'var(--color-ally-card)',
            border: '1px solid var(--color-ally-border)',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '11px',
                color: 'var(--color-ally-muted)',
                marginBottom: '4px',
              }}
            >
              Game Mode
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'white' }}>
              {getGameMode((gameData as any).gameQueueConfigId)}
            </div>
          </div>
          <div>
            <div
              style={{
                fontSize: '11px',
                color: 'var(--color-ally-muted)',
                marginBottom: '4px',
              }}
            >
              Game Length
            </div>
            <div className="font-display text-sm font-bold text-ally-accent">
              {formatGameLength(gameLength)}
            </div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <SearchInputWithSuggestions
          value={searchName}
          onChange={setSearchName}
          placeholder={ingameSearchPlaceholder || 'Summoner name…'}
          kinds={['summoner']}
          wrapperClassName="flex-1"
          inputStyle={{
            width: '100%',
            background: 'var(--color-ally-elevated)',
            border: '1px solid var(--color-ally-border)',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '13px',
            color: 'var(--color-ally-text)',
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          style={{
            background: 'var(--color-ally-elevated)',
            border: '1px solid var(--color-ally-border)',
            borderRadius: '6px',
            padding: '8px 12px',
            fontSize: '13px',
            color: 'var(--color-ally-text)',
            outline: 'none',
          }}
        >
          <option value="na1">NA</option>
          <option value="euw1">EUW</option>
          <option value="kr">KR</option>
          <option value="jp1">JP</option>
        </select>
        <button
          onClick={handleSearch}
          className="rounded-md bg-ally-accent px-4 py-2 text-sm font-semibold text-ally-bg hover:opacity-90 ally-transition-filter"
          style={{ border: 'none', cursor: 'pointer' }}
        >
          Search
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              style={{
                height: '120px',
                borderRadius: '10px',
                background:
                  'linear-gradient(90deg, #111827 25%, #1f2937 50%, #111827 75%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite',
              }}
            />
          ))}
        </div>
      ) : gameFound ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '12px',
          }}
        >
          {displayPlayers.map((player, i) => (
            <div
              key={i}
              style={{
                background: 'var(--color-ally-card)',
                border: '1px solid var(--color-ally-border)',
                borderRadius: '10px',
                padding: '12px',
                transition: 'all 0.15s ease',
                cursor: 'pointer',
                display: 'flex',
                gap: '12px',
                alignItems: 'center',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor =
                  'color-mix(in srgb, var(--color-ally-accent) 30%, transparent)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-ally-border)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  background: 'var(--color-ally-elevated)',
                  border: '2px solid var(--color-ally-border)',
                  overflow: 'hidden',
                  flexShrink: 0,
                }}
              >
                <img
                  src={`https://ddragon.leagueoflegends.com/cdn/14.1.1/img/profileicon/${player.profileIconId}.png`}
                  alt={player.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: 'white',
                    marginBottom: '2px',
                  }}
                >
                  {player.name}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--color-ally-muted)',
                    marginBottom: '6px',
                  }}
                >
                  {player.rank} · {player.lp} LP
                </div>
                <div
                  style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}
                >
                  {player.recentPlacements.length > 0 ? (
                    player.recentPlacements.map((place, j) => (
                      <div
                        key={j}
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '4px',
                          background: getPlacementColor(place),
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '11px',
                          fontWeight: 700,
                          color: 'white',
                        }}
                      >
                        {place}
                      </div>
                    ))
                  ) : (
                    <div
                      style={{
                        fontSize: '10px',
                        color: 'var(--color-ally-inactive)',
                      }}
                    >
                      Fetching stats...
                    </div>
                  )}
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div className="text-[11px] text-ally-muted">
                    Avg:{' '}
                    <span style={{ color: 'white', fontWeight: 600 }}>
                      {player.avgPlace > 0 ? player.avgPlace.toFixed(1) : '-'}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-ally-accent">
                    {player.predictedComp}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '200px',
            color: 'var(--color-ally-muted)',
            fontSize: '14px',
          }}
        >
          Not currently in a TFT game
        </div>
      )}

      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}

export function DesktopApp() {
  const { champions, augments: rosterAugments } = useTFTGameData();
  const state = useAppStore((s: any) => s.gameState);
  const accentColor =
    useAppStore((s: any) => s.settings.accentColor) ?? '#35c3e7';
  const lastRawRef = useRef<string>('');
  const [activePage, setActivePage] = useState<string>('in-game');
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [headerSearch, setHeaderSearch] = useState('');
  const [matchHistorySummonerPrefill, setMatchHistorySummonerPrefill] =
    useState<string | null>(null);
  const [matchHistoryExpandedMatchId, setMatchHistoryExpandedMatchId] =
    useState<string | null>(null);
  const [selectedItemName, setSelectedItemName] = useState<string | null>(null);
  const [selectedAugmentName, setSelectedAugmentName] = useState<string | null>(
    null,
  );
  const [selectedTraitName, setSelectedTraitName] = useState<string | null>(
    null,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState<
    'online' | 'issues' | 'offline' | 'unknown'
  >('unknown');
  // Unit Guide filters
  const [unitQuery, setUnitQuery] = useState('');
  const [unitCostFilter, setUnitCostFilter] = useState<number | 'all'>('all');
  const [unitTierFilter, setUnitTierFilter] = useState('all');

  // Synergy Guide filters
  const [synergyQuery, setSynergyQuery] = useState('');
  const [synergyTypeFilter, setSynergyTypeFilter] = useState('all');

  // Items Guide filters
  const [itemQuery, setItemQuery] = useState('');
  const [itemTagFilter, setItemTagFilter] = useState('all');
  const [itemTierFilter, setItemTierFilter] = useState('all');

  // Augment Guide filters
  const [augmentQuery, setAugmentQuery] = useState('');
  const [augmentTierFilter, setAugmentTierFilter] = useState('all');
  const [augmentTagFilter, setAugmentTagFilter] = useState('all');

  // God Boons Guide filters
  const [godBoonQuery, setGodBoonQuery] = useState('');
  const [godBoonGodFilter, setGodBoonGodFilter] = useState('all');
  const [navStack, setNavStack] = useState<DesktopNavSnapshot[]>([]);

  const navBackLabel =
    navStack.length > 0
      ? desktopPageLabel(navStack[navStack.length - 1].page, NAV_TABS)
      : null;

  const captureNavSnapshot = useCallback(
    (): DesktopNavSnapshot => ({
      page: activePage,
      selectedUnitId,
      selectedItemName,
      selectedAugmentName,
      selectedTraitName,
      matchHistorySummonerPrefill,
      matchHistoryExpandedMatchId,
      unitQuery,
      unitCostFilter,
      unitTierFilter,
      itemQuery,
      itemTagFilter,
      itemTierFilter,
      synergyQuery,
      synergyTypeFilter,
      augmentQuery,
      augmentTierFilter,
      augmentTagFilter,
    }),
    [
      activePage,
      selectedUnitId,
      selectedItemName,
      selectedAugmentName,
      selectedTraitName,
      matchHistorySummonerPrefill,
      matchHistoryExpandedMatchId,
      unitQuery,
      unitCostFilter,
      unitTierFilter,
      itemQuery,
      itemTagFilter,
      itemTierFilter,
      synergyQuery,
      synergyTypeFilter,
      augmentQuery,
      augmentTierFilter,
      augmentTagFilter,
    ],
  );

  const applyNavSnapshot = useCallback((snap: DesktopNavSnapshot) => {
    setActivePage(snap.page);
    setSelectedUnitId(snap.selectedUnitId);
    setSelectedItemName(snap.selectedItemName);
    setSelectedAugmentName(snap.selectedAugmentName);
    setSelectedTraitName(snap.selectedTraitName);
    setMatchHistorySummonerPrefill(snap.matchHistorySummonerPrefill);
    setMatchHistoryExpandedMatchId(snap.matchHistoryExpandedMatchId);
    setUnitQuery(snap.unitQuery);
    setUnitCostFilter(snap.unitCostFilter);
    setUnitTierFilter(snap.unitTierFilter);
    setItemQuery(snap.itemQuery);
    setItemTagFilter(snap.itemTagFilter);
    setItemTierFilter(snap.itemTierFilter);
    setSynergyQuery(snap.synergyQuery);
    setSynergyTypeFilter(snap.synergyTypeFilter);
    setAugmentQuery(snap.augmentQuery);
    setAugmentTierFilter(snap.augmentTierFilter);
    setAugmentTagFilter(snap.augmentTagFilter);
  }, []);

  const pushNav = useCallback(() => {
    setNavStack((prev) => [...prev, captureNavSnapshot()]);
  }, [captureNavSnapshot]);

  const goBack = useCallback(() => {
    setNavStack((prev) => {
      if (prev.length === 0) return prev;
      const snap = prev[prev.length - 1];
      applyNavSnapshot(snap);
      return prev.slice(0, -1);
    });
  }, [applyNavSnapshot]);

  const clearNavStack = useCallback(() => {
    setNavStack([]);
  }, []);
  const headerTypewriterWords = useMemo(() => {
    const items = Object.keys(ITEM_RECIPES);
    const summoners = [...EXAMPLE_SUMMONERS];
    const out: string[] = [];
    const rounds = Math.max(
      items.length,
      champions.length,
      rosterAugments.length,
      summoners.length,
    );
    for (let i = 0; i < rounds; i++) {
      out.push(items[i % items.length]);
      out.push(champions[i % champions.length].name);
      out.push(rosterAugments[i % rosterAugments.length].name);
      out.push(summoners[i % summoners.length]);
    }
    return out;
  }, [champions, rosterAugments]);

  const { placeholderAnimated: headerPlaceholderAnimated } =
    useTypewriterPlaceholder(headerTypewriterWords, headerSearch.length > 0);

  const clearMatchHistorySummonerPrefill = useCallback(() => {
    setMatchHistorySummonerPrefill(null);
  }, []);

  const clearSelectedItemName = useCallback(() => {
    setSelectedItemName(null);
  }, []);

  const clearSelectedUnitId = useCallback(() => {
    setSelectedUnitId(null);
  }, []);

  const clearSelectedAugmentName = useCallback(() => {
    setSelectedAugmentName(null);
  }, []);

  const clearSelectedTraitName = useCallback(() => {
    setSelectedTraitName(null);
  }, []);

  const handleMatchHistoryItemNavigate = useCallback(
    (itemName: string) => {
      pushNav();
      setActivePage('items');
      setItemQuery('');
      setItemTagFilter('all');
      setItemTierFilter('all');
      setSelectedItemName(itemName);
    },
    [pushNav],
  );

  const handleMatchHistoryUnitNavigate = useCallback(
    (unitName: string) => {
      const canonical = resolveCanonicalUnitName(unitName);
      pushNav();
      setActivePage('units');
      setUnitQuery('');
      setUnitCostFilter('all');
      setUnitTierFilter('all');
      setSelectedUnitId(canonical);
    },
    [pushNav],
  );

  const handleMatchHistoryAugmentNavigate = useCallback(
    (augmentName: string) => {
      pushNav();
      setActivePage('augments');
      setAugmentQuery('');
      setAugmentTierFilter('all');
      setAugmentTagFilter('all');
      setSelectedAugmentName(augmentName);
    },
    [pushNav],
  );

  const handleMatchHistoryTraitNavigate = useCallback(
    (traitName: string) => {
      pushNav();
      setActivePage('traits');
      setSynergyQuery('');
      setSynergyTypeFilter('all');
      setSelectedTraitName(traitName);
    },
    [pushNav],
  );

  function handleGlobalSearchPick(s: SearchSuggestion) {
    pushNav();
    switch (s.kind) {
      case 'unit': {
        setActivePage('units');
        const u = champions.find((x) => x.name === s.label);
        setSelectedUnitId(u ? u.name : s.label);
        setUnitQuery(s.label);
        break;
      }
      case 'item':
        setActivePage('items');
        setItemQuery(s.label);
        break;
      case 'trait':
        setActivePage('traits');
        setSynergyQuery(s.label);
        break;
      case 'augment':
        setActivePage('augments');
        setAugmentQuery(s.label);
        break;
      case 'summoner':
        setActivePage('match-history');
        setMatchHistorySummonerPrefill(s.label);
        break;
    }
    setHeaderSearch('');
  }

  useEffect(() => {
    return subscribeToStateSnapshots();
  }, []);

  useEffect(() => {
    const region = useAppStore.getState().settings.region ?? 'euw1';
    getServerStatus(region)
      .then((data) => {
        if (!data) {
          setServerStatus('unknown');
          return;
        }
        const incidents = (data as { incidents?: unknown[] }).incidents;
        const maintenances = (data as { maintenances?: unknown[] })
          .maintenances;
        const hasIssues =
          (incidents?.length ?? 0) > 0 || (maintenances?.length ?? 0) > 0;
        setServerStatus(hasIssues ? 'issues' : 'online');
      })
      .catch(() => setServerStatus('unknown'));
  }, []);

  async function handleMinimize() {
    overwolf.windows.minimize(await getCurrentWindowId(), () => {});
  }
  async function handleClose() {
    overwolf.windows.close(await getCurrentWindowId(), () => {});
  }

  async function handleMaximize() {
    overwolf.windows.maximize(await getCurrentWindowId(), () => {});
  }

  const rawJson = state
    ? JSON.stringify(state.raw, null, 2)
    : 'Waiting for data...';
  if (rawJson !== lastRawRef.current) lastRawRef.current = rawJson;

  return (
    <ThemeProvider>
      <style>{`
        html { scroll-behavior: smooth; }

        .custom-scrollbar {
          direction: ltr;
          scrollbar-width: thin;
          scrollbar-color: var(--color-ally-border) var(--color-ally-bg);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: var(--color-ally-bg);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: var(--color-ally-border);
          border-radius: 4px;
          border: 1px solid var(--color-ally-elevated);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--color-ally-accent);
        }
        .filter-sidebar-enter {
          animation: slideInLeft 250ms cubic-bezier(0.25, 1, 0.5, 1);
        }
        .smooth-scroll { scroll-behavior: smooth; }
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div
        className="flex h-full w-full flex-col overflow-hidden bg-ally-bg font-sans text-ally-text"
        style={{ '--color-ally-accent': accentColor } as React.CSSProperties}
      >
        {/* Top Bar */}
        <div
          className="h-12 bg-[#111111] flex items-center px-4 flex-shrink-0 relative"
          style={
            {
              WebkitAppRegion: 'drag',
              boxShadow: 'inset 0 -1px 2px rgba(0,0,0,0.3)',
            } as Record<string, string>
          }
        >
          {/* Left: ALLY Logo */}
          <div
            className="absolute"
            style={
              { left: '19px', WebkitAppRegion: 'no-drag' } as Record<
                string,
                string
              >
            }
          >
            <svg viewBox="0 0 70 70" fill="none" className="h-5 w-auto">
              <path
                d="M35 0L67 62.5H49.5L37 30L17 62.5H2"
                className="stroke-ally-accent"
                strokeWidth="8"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              <line
                x1="12"
                y1="43.75"
                x2="49.5"
                y2="43.75"
                className="stroke-ally-accent"
                strokeWidth="7"
              />
            </svg>
          </div>

          {/* Center: Search Bar */}
          <div
            className="flex-1 flex justify-center"
            style={{ WebkitAppRegion: 'no-drag' } as Record<string, string>}
          >
            <SearchInputWithSuggestions
              value={headerSearch}
              onChange={setHeaderSearch}
              placeholder={
                headerPlaceholderAnimated || 'Search items, units, traits…'
              }
              kinds="all"
              maxSuggestions={10}
              onSuggestionPick={handleGlobalSearchPick}
              listZIndex={200}
              wrapperClassName="w-64"
              inputClassName="bg-ally-elevated border-none rounded-lg px-3 py-1.5 text-[13px] text-ally-text placeholder:text-ally-inactive outline-none w-full transition-colors focus-visible:ring-2 focus-visible:ring-ally-accent"
              inputStyle={{
                boxShadow:
                  'inset 1px 1px 2px rgba(0,0,0,0.5), inset -1px -1px 2px rgba(255,255,255,0.05)',
              }}
            />
          </div>

          {/* Right: Icons + Window Controls */}
          <div
            className="ml-auto flex items-center gap-1"
            style={{ WebkitAppRegion: 'no-drag' } as Record<string, string>}
          >
            {/* Discord */}
            <button
              aria-label="Discord"
              title="Discord"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ally-text hover:bg-ally-elevated hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-ally-accent ally-transition-filter"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.878.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.927 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.878.076.076 0 0 0-.04.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.069-2.157-2.38 0-1.312.956-2.38 2.157-2.38 1.21 0 2.176 1.068 2.157 2.38 0 1.312-.956 2.38-2.157 2.38zm7.975 0c-1.183 0-2.157-1.069-2.157-2.38 0-1.312.955-2.38 2.157-2.38 1.21 0 2.176 1.068 2.157 2.38 0 1.312-.946 2.38-2.157 2.38z" />
              </svg>
            </button>

            {/* Notifications */}
            <button
              aria-label="Notifications"
              title="Notifications"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ally-text hover:bg-ally-elevated hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-ally-accent ally-transition-filter"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
            </button>

            {/* Settings */}
            <div className="relative">
              <button
                onClick={() => setSettingsOpen(!settingsOpen)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-ally-text hover:bg-ally-elevated hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-ally-accent ally-transition-filter"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </button>

              {/* Settings Dropdown */}
              {settingsOpen && (
                <div className="absolute right-0 top-10 w-56 bg-ally-elevated border border-ally-border rounded-lg p-4 z-50 shadow-card">
                  <div className="text-ally-text text-sm">Settings</div>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="w-px h-5 bg-ally-elevated mx-1" />

            {/* Window Controls */}
            <button
              onClick={handleMinimize}
              aria-label="Minimize"
              title="Minimize"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ally-text hover:bg-ally-elevated hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-ally-accent ally-transition-filter"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
            <button
              onClick={handleMaximize}
              aria-label="Maximize"
              title="Maximize"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ally-text hover:bg-ally-elevated hover:scale-105 active:scale-95 focus-visible:ring-2 focus-visible:ring-ally-accent ally-transition-filter"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              </svg>
            </button>
            <button
              onClick={handleClose}
              aria-label="Close"
              title="Close"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-ally-text hover:bg-ally-error/20 hover:text-ally-error ally-transition-filter"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          {/* Left Icon Sidebar */}
          <div className="w-14 bg-[#111111] flex flex-col items-center py-3 gap-1 flex-shrink-0 border-r border-ally-border">
            {NAV_TABS.map((tab) => (
              <div key={tab.id} className="relative group">
                <button
                  onClick={() => {
                    clearNavStack();
                    setActivePage(tab.id);
                    setSelectedUnitId(null);
                  }}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center cursor-pointer ally-transition-filter focus-visible:ring-2 focus-visible:ring-ally-accent hover:shadow-lg ${
                    activePage === tab.id
                      ? 'bg-ally-elevated text-ally-text'
                      : 'text-ally-muted hover:bg-ally-elevated hover:text-ally-text hover:scale-105'
                  }`}
                >
                  {tab.icon}
                </button>
                <div className="absolute left-12 top-1/2 -translate-y-1/2 bg-ally-elevated border border-ally-border text-ally-text text-[12px] px-4 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-card">
                  {tab.label}
                </div>
              </div>
            ))}
            <div className="flex-1" />
            {/* Settings */}
            <div className="relative group">
              <button
                onClick={() => {
                  clearNavStack();
                  setActivePage('settings');
                }}
                className={`w-10 h-10 rounded-lg flex items-center justify-center ally-transition-filter focus-visible:ring-2 focus-visible:ring-ally-accent hover:shadow-lg ${
                  activePage === 'settings'
                    ? 'bg-ally-elevated text-ally-text'
                    : 'text-ally-muted hover:bg-ally-elevated hover:text-ally-text hover:scale-105'
                }`}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06-.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </button>
              <div className="absolute left-12 top-1/2 -translate-y-1/2 bg-ally-elevated border border-ally-border text-ally-text text-[12px] px-4 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-card">
                Settings
              </div>
            </div>
            {/* Profile */}
            <div className="relative group">
              <button className="w-10 h-10 rounded-lg flex items-center justify-center text-ally-muted hover:bg-ally-elevated hover:text-ally-text ally-transition-filter">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5"
                >
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </button>
              <div className="absolute left-12 top-1/2 -translate-y-1/2 bg-ally-elevated border border-ally-border text-ally-text text-[12px] px-4 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-card">
                Profile
              </div>
            </div>
          </div>

          {/* Page Content */}
          <div
            key={activePage}
            className={`min-h-0 min-w-0 flex-1 flex flex-col overflow-hidden bg-ally-bg ${
              [
                'comps',
                'units',
                'traits',
                'items',
                'augments',
                'god-boons',
                'team-builder',
                'match-history',
              ].includes(activePage)
                ? ''
                : 'px-8 py-6'
            }`}
            style={{ animation: 'fadeIn 0.15s ease' }}
          >
            {navBackLabel ? (
              <PageBackBar label={navBackLabel} onBack={goBack} />
            ) : null}
            <div
              className={`min-h-0 min-w-0 flex-1 overflow-y-auto custom-scrollbar ${
                [
                  'comps',
                  'units',
                  'traits',
                  'items',
                  'augments',
                  'god-boons',
                  'team-builder',
                  'match-history',
                ].includes(activePage)
                  ? ''
                  : ''
              }`}
            >
              {activePage === 'in-game' ? (
                <InGamePage />
              ) : activePage === 'comps' ? (
                <CompsPage
                  onNavigate={(page) => {
                    pushNav();
                    setActivePage(page);
                  }}
                />
              ) : activePage === 'items' ? (
                <ItemsGuide
                  query={itemQuery}
                  setQuery={setItemQuery}
                  tagFilter={itemTagFilter}
                  setTagFilter={setItemTagFilter}
                  tierFilter={itemTierFilter}
                  setTierFilter={setItemTierFilter}
                  initialItem={selectedItemName}
                  onInitialItemApplied={clearSelectedItemName}
                  crossNavBackLabel={navBackLabel}
                  onCrossNavBack={goBack}
                  onItemSelect={(itemName) =>
                    console.log('Selected item:', itemName)
                  }
                />
              ) : activePage === 'team-builder' ? (
                <TeamBuilder
                  onNavigate={(page, id) => {
                    pushNav();
                    setActivePage(page);
                    if (page === 'units' && id) setSelectedUnitId(id);
                  }}
                />
              ) : activePage === 'match-history' ? (
                <MatchHistory
                  summonerSearchPrefill={matchHistorySummonerPrefill}
                  onSummonerSearchPrefillApplied={
                    clearMatchHistorySummonerPrefill
                  }
                  expandedMatchId={matchHistoryExpandedMatchId}
                  onExpandedMatchIdChange={setMatchHistoryExpandedMatchId}
                  onItemNavigate={handleMatchHistoryItemNavigate}
                  onUnitNavigate={handleMatchHistoryUnitNavigate}
                  onAugmentNavigate={handleMatchHistoryAugmentNavigate}
                  onTraitNavigate={handleMatchHistoryTraitNavigate}
                />
              ) : activePage === 'units' ? (
                <UnitGuide
                  query={unitQuery}
                  setQuery={setUnitQuery}
                  costFilter={unitCostFilter}
                  setCostFilter={setUnitCostFilter}
                  tierFilter={unitTierFilter}
                  setTierFilter={setUnitTierFilter}
                  onUnitSelect={(unitId) =>
                    console.log('Selected unit:', unitId)
                  }
                  initialUnit={selectedUnitId}
                  onInitialUnitApplied={clearSelectedUnitId}
                  crossNavBackLabel={navBackLabel}
                  onCrossNavBack={goBack}
                />
              ) : activePage === 'traits' ? (
                <SynergyGuide
                  query={synergyQuery}
                  setQuery={setSynergyQuery}
                  typeFilter={synergyTypeFilter}
                  setTypeFilter={setSynergyTypeFilter}
                  initialTrait={selectedTraitName}
                  onInitialTraitApplied={clearSelectedTraitName}
                  crossNavBackLabel={navBackLabel}
                  onCrossNavBack={goBack}
                  onSynergySelect={(synergyId) =>
                    console.log('Selected synergy:', synergyId)
                  }
                />
              ) : activePage === 'augments' ? (
                <AugmentGuide
                  query={augmentQuery}
                  setQuery={setAugmentQuery}
                  tierFilter={augmentTierFilter}
                  setTierFilter={setAugmentTierFilter}
                  tagFilter={augmentTagFilter}
                  setTagFilter={setAugmentTagFilter}
                  initialAugment={selectedAugmentName}
                  onInitialAugmentApplied={clearSelectedAugmentName}
                  crossNavBackLabel={navBackLabel}
                  onCrossNavBack={goBack}
                  onAugmentSelect={(augmentId) =>
                    console.log('Selected augment:', augmentId)
                  }
                />
              ) : activePage === 'god-boons' ? (
                <GodBoonsGuide
                  query={godBoonQuery}
                  setQuery={setGodBoonQuery}
                  godFilter={godBoonGodFilter}
                  setGodFilter={setGodBoonGodFilter}
                />
              ) : activePage === 'settings' ? (
                <Settings />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <span className="text-white text-sm capitalize">
                    {activePage.replace('-', ' ')}
                  </span>
                </div>
              )}
            </div>
          </div>
          <DesktopRightRail serverStatus={serverStatus} />
          <Footer />
        </div>
      </div>
    </ThemeProvider>
  );
}
