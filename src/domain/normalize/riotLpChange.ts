/** Riot ranked TFT queue (Set 17+). */
export const TFT_RANKED_QUEUE_ID = 1100;

const PLACEMENT_DELTA_KEY = "EventSkill_PlacementDelta";

function readPlacementDeltaRaw(
  skillTree: Record<string, number> | undefined,
): number | undefined {
  if (!skillTree) return undefined;
  const direct = skillTree[PLACEMENT_DELTA_KEY];
  if (typeof direct === "number") return direct;
  for (const [key, value] of Object.entries(skillTree)) {
    if (key.includes("PlacementDelta") && typeof value === "number") {
      return value;
    }
  }
  return undefined;
}

function isPlausibleLpDelta(lp: number, placement: number): boolean {
  if (placement >= 1 && placement <= 4) return lp >= 0 && lp <= 150;
  if (placement >= 5 && placement <= 8) return lp <= 0 && lp >= -150;
  return false;
}

/**
 * Parse ranked LP change from Riot `ParticipantDto.skill_tree`.
 * Values are stored at 10× LP (e.g. 600 → +60 LP); validated against placement rules.
 */
export function parseRiotSkillTreeLpChange(
  skillTree: Record<string, number> | undefined,
  placement: number | null | undefined,
  queueId: number | null | undefined,
): number | null {
  if (queueId !== TFT_RANKED_QUEUE_ID) return null;
  if (typeof placement !== "number" || placement < 1 || placement > 8) return null;

  const raw = readPlacementDeltaRaw(skillTree);
  if (typeof raw !== "number") return null;
  if (raw === 0) return 0;

  const magnitudes = [
    Math.abs(raw),
    Math.round(Math.abs(raw) / 10),
    Math.round(Math.abs(raw) / 100),
  ];

  const signs: number[] = [];
  if (placement <= 4) signs.push(1);
  if (placement >= 5) signs.push(-1);
  if (raw < 0) signs.unshift(-1);
  if (raw > 0 && placement <= 4) signs.unshift(1);

  const candidates: number[] = [];
  for (const sign of [...new Set(signs)]) {
    for (const mag of magnitudes) {
      candidates.push(sign * mag);
    }
  }
  candidates.push(raw, Math.round(raw / 10), Math.round(raw / 100));

  for (const lp of candidates) {
    if (isPlausibleLpDelta(lp, placement)) return lp;
  }

  return null;
}

export function isRankedTftQueue(queueId: number | null | undefined): boolean {
  return queueId === TFT_RANKED_QUEUE_ID;
}
