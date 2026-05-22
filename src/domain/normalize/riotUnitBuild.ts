import type { TftParticipant } from "@/types/riot";
import { isPlayableRosterUnit } from "@/lib/unitRosterFilter";
import { normalizeChampionId, normalizeItemId } from "@/shared/gameEngine";
import { resolveCanonicalUnitName } from "@/utils/unitDisplay";
import type { UnitBuildInput } from "./matchUnits";

function isPlaceholderItemId(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (/^0+$/.test(trimmed)) return true;
  return /^TFT\d*_Item_(Empty|Blank|None)/i.test(trimmed);
}

/** Prefer Riot string item ids; ignore empty placeholders. */
export function extractRiotUnitItemIds(
  unit: TftParticipant["units"][number],
): string[] {
  const fromNames = (unit.itemNames ?? [])
    .map((raw) => String(raw).trim())
    .filter((raw) => raw.length > 0 && !isPlaceholderItemId(raw));

  if (fromNames.length > 0) {
    return fromNames.map((raw) => normalizeItemId(raw)).filter(Boolean);
  }

  const fromLegacyItems = (unit.items ?? [])
    .map((raw) => String(raw).trim())
    .filter((raw) => raw.length > 0 && !/^0+$/.test(raw) && !isPlaceholderItemId(raw));

  if (fromLegacyItems.length > 0) {
    return fromLegacyItems.map((raw) => normalizeItemId(raw)).filter(Boolean);
  }

  return [];
}

function riotUnitName(u: TftParticipant["units"][number]): string {
  const charId = String(u.character_id || "").trim();
  if (/^TFT/i.test(charId)) return normalizeChampionId(charId);
  const display = String(u.name || charId).trim();
  return display ? resolveCanonicalUnitName(display) : "";
}

export function riotParticipantUnitBuilds(participant: TftParticipant): UnitBuildInput[] {
  return participant.units
    .filter((u) => isPlayableRosterUnit(u.character_id, u.name))
    .map((u) => {
      const charId = String(u.character_id || "").trim();
      const name = riotUnitName(u);
      return {
        name,
        apiName: /^TFT/i.test(charId) ? charId : null,
        starLevel: u.tier > 0 ? u.tier : null,
        items: extractRiotUnitItemIds(u),
      };
    })
    .filter((u) => u.name.length > 0);
}
