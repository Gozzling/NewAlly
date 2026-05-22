/**
 * Single source for the live TFT set / static-meta label used by coaching, data cache keys, and UI.
 * Bump {@link SET_17_PATCH} when Riot ships a new set.
 */

export interface PatchInfo {
  patch: string
  setNumber: number
  setName: string
  tftPatch: string
}

export const SET_17_PATCH: PatchInfo = {
  patch: '17.1',
  setNumber: 17,
  setName: 'Space Gods',
  tftPatch: '17.1',
}

/** Riot `tft_set_number` for match-v5 filtering and coach history fetch. */
export const CURRENT_TFT_SET_NUMBER = SET_17_PATCH.setNumber

/**
 * Passed to `recommendationsFromGameState` / recommendation engine as the static meta revision tag.
 * Derived from the active set so it stays aligned with {@link CURRENT_TFT_SET_NUMBER}.
 */
export const STATIC_META_VERSION = `set${SET_17_PATCH.setNumber}`
