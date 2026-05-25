import type { MatchDetail, TftParticipant } from "@/types/riot";

function normalizePuuid(value: string | undefined | null): string {
  return String(value ?? "").trim().toLowerCase();
}

/**
 * Resolve the searched player's TFT match participant.
 * Riot guarantees metadata.participants order aligns with info.participants when
 * participant.puuid is missing on older payloads.
 */
export function findRiotParticipant(
  detail: MatchDetail,
  puuid: string,
): TftParticipant | undefined {
  const target = normalizePuuid(puuid);
  if (!target) return undefined;

  const participants = detail.info.participants ?? [];
  const direct = participants.find((p) => normalizePuuid(p.puuid) === target);
  if (direct) return direct;

  const meta = detail.metadata.participants ?? [];
  const metaIndex = meta.findIndex((id) => normalizePuuid(id) === target);
  if (metaIndex >= 0 && participants[metaIndex]) {
    return participants[metaIndex];
  }

  return undefined;
}

export function isValidTftPlacement(placement: number | null | undefined): placement is number {
  return typeof placement === "number" && placement >= 1 && placement <= 8;
}
