import { useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { subscribeToStateSnapshots } from '@/services/ipcService'
import { OverlayCompTracker } from './components/OverlayCompTracker'
import { OverlayTraitPanel } from './components/OverlayTraitPanel'
import { OverlayItemPanel } from './components/OverlayItemPanel'
import { OverlayMiniBoard } from './components/OverlayMiniBoard'
import { OverlayShopGuide } from './components/OverlayShopGuide'
import { OverlayCoachPanel } from './components/OverlayCoachPanel'
import { OverlayAugmentRecommendations } from './components/OverlayAugmentRecommendations'
import { useOverlayRecommendations } from '@/hooks/useOverlayRecommendations'
import type { TftGameState } from '@/types/tft'
import { Footer } from '@/components/Footer';

function HudBar({
  gold,
  roundType,
  stage,
  health,
}: {
  gold?: number | null
  roundType?: string | null
  stage?: string | null
  health?: number | null
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-ally-border bg-ally-card/90 px-3 py-1.5 text-[10px] pointer-events-none shadow-card">
      <span className="font-semibold text-ally-placementFirst">G: {gold ?? '–'}</span>
      <span className="text-ally-muted">|</span>
      <span className="text-ally-text">{stage ?? '–'}</span>
      <span className="text-ally-muted">|</span>
      <span className="text-ally-accent">{roundType ?? '–'}</span>
      <span className="text-ally-muted">|</span>
      <span className="text-ally-placementBot4">HP: {health ?? '–'}</span>
    </div>
  )
}

export function OverlayApp() {
  const state = useAppStore((s) => s.gameState) as TftGameState
  const guideModeEnabled = useAppStore((s) => s.guideModeEnabled)
  const toggleGuideMode = useAppStore((s) => s.toggleGuideMode)
  const { recommendations } = useOverlayRecommendations(state)

  useEffect(() => {
    return subscribeToStateSnapshots()
  }, [])

  if (!state?.isInGame) {
return (
    <>
      <div className="w-full h-full flex items-center justify-center pointer-events-none">
        <div className="rounded-lg border border-ally-border bg-ally-card/90 px-4 py-2 text-[10px] text-ally-muted">
          Waiting for TFT...
        </div>
      </div>
      <Footer />
    </>
  )
  }

  return (
    <>
      <div className="w-full h-full relative pointer-events-none">
      <div className="flex items-center justify-between mb-2">
        <HudBar
          gold={state.gold}
          roundType={state.round_type}
          health={state.roster.find((p) => p.isLocalPlayer)?.health ?? null}
        />
        <button
          onClick={() => toggleGuideMode(!guideModeEnabled)}
          className="rounded px-2 py-1 text-xs text-ally-accent bg-ally-accent/20 hover:bg-ally-accent/30 hover:text-ally-text ally-transition-filter pointer-events-auto"
        >
          Guide Mode: {guideModeEnabled ? 'On' : 'Off'}
        </button>
      </div>
      <div className="absolute top-14 left-0 w-64 flex flex-col gap-2 p-2 font-sans text-xs pointer-events-none">
        <OverlayCoachPanel recommendations={recommendations} />
        <OverlayAugmentRecommendations gameState={state} />
        <OverlayCompTracker />
        <OverlayTraitPanel />
        <OverlayMiniBoard />
        <OverlayItemPanel />
        {guideModeEnabled && <OverlayShopGuide />}
    </div>
    </div>
    <Footer />
    </>
  )
}