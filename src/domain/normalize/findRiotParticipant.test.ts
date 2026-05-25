import { describe, expect, it } from "vitest";
import type { MatchDetail } from "@/types/riot";
import { findRiotParticipant, isValidTftPlacement } from "./findRiotParticipant";

function detail(partials: Partial<MatchDetail>): MatchDetail {
  return {
    metadata: {
      data_version: "2",
      match_id: "NA1_1",
      participants: partials.metadata?.participants ?? [],
    },
    info: {
      game_datetime: 1_700_000_000_000,
      game_length: 1800,
      game_version: "14.1",
      participants: partials.info?.participants ?? [],
      queue_id: 1100,
      tft_game_type: "standard",
      tft_set_number: 17,
      tft_set_core_name: "TFTSet17",
    },
  };
}

describe("findRiotParticipant", () => {
  it("matches by participant.puuid", () => {
    const me = {
      puuid: "abc-123",
      placement: 2,
      level: 9,
      last_round: 30,
      time_eliminated: 1700,
      companion: { content_ID: "x", skin_ID: 1, species: "Pet" },
      traits: [],
      units: [],
      augments: [],
    };
    const d = detail({
      metadata: { data_version: "2", match_id: "NA1_1", participants: ["abc-123", "other"] },
      info: {
        game_datetime: 1,
        game_length: 1,
        game_version: "1",
        queue_id: 1,
        tft_game_type: "standard",
        tft_set_number: 17,
        tft_set_core_name: "TFTSet17",
        participants: [me, { ...me, puuid: "other", placement: 8 }],
      },
    });
    expect(findRiotParticipant(d, "abc-123")?.placement).toBe(2);
  });

  it("falls back to metadata.participants index when puuid missing on row", () => {
    const row = {
      placement: 4,
      level: 8,
      last_round: 28,
      time_eliminated: 1600,
      companion: { content_ID: "x", skin_ID: 1, species: "Pet" },
      traits: [],
      units: [{ character_id: "TFT17_Ahri", itemNames: [], name: "Ahri", rarity: 3, tier: 2 }],
      augments: [],
    };
    const d = detail({
      metadata: { data_version: "2", match_id: "NA1_2", participants: ["target-puuid", "other-puuid"] },
      info: {
        game_datetime: 1,
        game_length: 1,
        game_version: "1",
        queue_id: 1,
        tft_game_type: "standard",
        tft_set_number: 17,
        tft_set_core_name: "TFTSet17",
        participants: [
          { ...row, puuid: "" },
          { ...row, placement: 8, puuid: "other-puuid" },
        ],
      },
    });
    expect(findRiotParticipant(d, "target-puuid")?.placement).toBe(4);
    expect(findRiotParticipant(d, "target-puuid")?.units[0]?.character_id).toBe("TFT17_Ahri");
  });
});

describe("isValidTftPlacement", () => {
  it("accepts 1-8 only", () => {
    expect(isValidTftPlacement(1)).toBe(true);
    expect(isValidTftPlacement(8)).toBe(true);
    expect(isValidTftPlacement(0)).toBe(false);
    expect(isValidTftPlacement(null)).toBe(false);
  });
});
