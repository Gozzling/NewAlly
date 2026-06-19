import { useState, useEffect, useMemo } from 'react'
import type { RiotRegion, PlayerCard, Match } from '../types/riot'
import { useAppStore } from '../store/useAppStore'
import { fetchPlayerCard } from '../services/riotApiClient'
import { fetchPlayerMatchHistoryViaPipeline } from '../services/matchHistoryService'
import { calculatePlayerStats } from '../services/playerStatsService'
import { StatCard } from '../components/StatCard'
import { MatchTable } from '../components/MatchTable'
import { Search, User, AlertCircle, Loader2, Clock } from 'lucide-react'
import { SearchInputWithSuggestions } from '@/components/SearchInputWithSuggestions'
import { useTypewriterPlaceholder } from '@/hooks/useTypewriterPlaceholder'
import { EXAMPLE_SUMMONERS } from '@/data/exampleSummoners'
import type { SearchSuggestion } from '@/utils/searchSuggestions'
import { normalizeSearchText } from '@/utils/searchSuggestions'

const REGIONS: { label: string; value: RiotRegion }[] = [
  { label: 'NA', value: 'na1' },
  { label: 'EUW', value: 'euw1' },
  { label: 'EUNE', value: 'eun1' },
  { label: 'KR', value: 'kr' },
  { label: 'BR', value: 'br1' },
  { label: 'JP', value: 'jp1' },
  { label: 'LAN', value: 'la1' },
  { label: 'LAS', value: 'la2' },
  { label: 'OCE', value: 'oc1' },
]

export function PlayerSearch() {
  const storeRegion = useAppStore((s) => s.settings.region)
  const setSelectedPlayer = useAppStore((s) => s.setSelectedPlayer)
  const addRecentSearch = useAppStore((s) => s.addRecentSearch)
  const recentSearches = useAppStore((s) => s.recentSearches)

  const [query, setQuery] = useState('')
  const [region, setRegion] = useState<RiotRegion>(storeRegion)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [player, setPlayer] = useState<PlayerCard | null>(null)
  const [matches, setMatches] = useState<Match[]>([])
  const [stats, setStats] = useState<ReturnType<typeof calculatePlayerStats> | null>(null)

  useEffect(() => {
    setRegion(storeRegion)
  }, [storeRegion])

  const summonerExamples = useMemo(() => [...EXAMPLE_SUMMONERS], [])
  const { placeholderAnimated: playerSearchPlaceholder } = useTypewriterPlaceholder(
    summonerExamples,
    query.length > 0,
  )

  const recentSummonerSuggestions = useMemo((): SearchSuggestion[] => {
    const n = normalizeSearchText(query)
    if (n.length < 2) return []
    return recentSearches
      .filter((r) => normalizeSearchText(r.name).includes(n))
      .slice(0, 5)
      .map((r) => ({
        kind: 'summoner' as const,
        id: `recent:${r.name}:${r.date}`,
        label: r.name,
      }))
  }, [recentSearches, query])

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    setPlayer(null)
    setMatches([])
    setStats(null)

    try {
      const card = await fetchPlayerCard(query.trim(), region)
      setPlayer(card)
      setSelectedPlayer(card)
      addRecentSearch({ name: card.name, region, date: Date.now() })
      const history = await fetchPlayerMatchHistoryViaPipeline(card.puuid, region, 20)
      setMatches(history)
      setStats(calculatePlayerStats(history))
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Unknown error')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <SearchInputWithSuggestions
          value={query}
          onChange={setQuery}
          placeholder={playerSearchPlaceholder || 'Summoner name…'}
          kinds={['summoner']}
          prependSuggestions={recentSummonerSuggestions}
          wrapperClassName="relative flex-1"
          listZIndex={100}
          leftSlot={
            <Search className="pointer-events-none absolute left-3 top-1/2 z-[1] w-4 -translate-y-1/2 text-ally-muted" />
          }
          inputClassName="w-full bg-ally-card border border-ally-border rounded-lg py-2.5 pl-9 pr-3 text-sm text-white placeholder-ally-muted focus:outline-none focus:border-ally-accent"
        />
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value as RiotRegion)}
          aria-label="Select region"
          className="bg-ally-card border border-ally-border rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-ally-accent"
        >
          {REGIONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={loading}
          className="bg-ally-accent hover:brightness-95 text-black font-semibold px-4 py-2.5 rounded-lg text-sm transition-colors disabled:opacity-50 flex items-center gap-1.5"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Search
        </button>
      </form>

      {recentSearches.length > 0 && !player && (
        <div className="bg-ally-card border border-ally-border rounded-xl p-4">
          <div className="text-[10px] uppercase tracking-widest text-ally-muted mb-2 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Recent Searches
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((r) => (
              <button
                key={`${r.name}-${r.date}`}
                onClick={() => { setQuery(r.name); setRegion(r.region as RiotRegion); }}
                className="px-3 py-1.5 bg-ally-bg border border-ally-border rounded-lg text-[11px] text-neutral-300 hover:border-ally-accent/50 transition-colors"
              >
                {r.name} <span className="text-ally-muted">({r.region.toUpperCase()})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 bg-red-950/30 border border-red-900/40 rounded-lg px-4 py-3 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {player && stats && (
        <>
          {/* Player card */}
          <div className="flex items-center gap-4 bg-ally-card border border-ally-border rounded-xl p-4">
            <div className="w-12 h-12 bg-ally-bg rounded-full flex items-center justify-center border border-ally-border">
              <User className="w-6 h-6 text-ally-muted" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-lg font-bold text-white">{player.name}</div>
              <div className="text-sm text-ally-muted">
                Level {player.level}
                {player.tier && player.rank && (
                  <span className="ml-2">
                    · {player.tier} {player.rank}
                    {player.lp !== null && ` · ${player.lp} LP`}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Total Games" value={String(stats.totalMatches)} />
            <StatCard label="Top-4 Rate" value={`${stats.top4Rate}%`} valueClass="text-green-400" />
            <StatCard label="Avg Placement" value={String(stats.avgPlacement)} valueClass="text-ally-accent" />
            <StatCard label="Win Rate" value={`${stats.winRate}%`} valueClass="text-yellow-400" />
          </div>

          {/* Most played comps */}
          {stats.mostPlayedComps.length > 0 && (
            <div className="bg-ally-card border border-ally-border rounded-xl p-4">
              <div className="text-[10px] uppercase tracking-widest text-ally-muted mb-3">Most Played Comps</div>
              <div className="space-y-2">
                {stats.mostPlayedComps.map((c) => (
                  <div key={c.comp} className="flex items-center justify-between text-sm">
                    <span className="text-neutral-300">{c.comp}</span>
                    <div className="flex items-center gap-3 text-[11px] text-ally-muted">
                      <span>{c.count} games</span>
                      <span className="text-green-400">{c.top4Rate}% top-4</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Match history */}
          <div>
            <div className="text-[10px] uppercase tracking-widest text-ally-muted mb-2">Match History</div>
            <MatchTable matches={matches} />
          </div>
        </>
      )}
    </div>
  )
}
