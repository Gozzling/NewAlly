/** Lowercase [a-z0-9] only — aligns TFT display names with API/GEP variants. */
export function unitMatchKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '')
}
