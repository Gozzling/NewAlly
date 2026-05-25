import { describe, expect, it } from "vitest";
import { extractRiotUnitItemIds, riotParticipantUnitBuilds } from "./riotUnitBuild";

describe("extractRiotUnitItemIds", () => {
  it("uses itemNames and strips placeholder ids", () => {
    const items = extractRiotUnitItemIds({
      character_id: "TFT17_Ahri",
      name: "Ahri",
      rarity: 3,
      tier: 2,
      itemNames: [
        "TFT_Item_InfinityEdge",
        "TFT_Item_Empty",
        "",
      ],
    });

    expect(items).toEqual(["TFT_Item_InfinityEdge"]);
  });

  it("falls back to legacy items array when itemNames is empty", () => {
    const items = extractRiotUnitItemIds({
      character_id: "TFT17_Jhin",
      name: "Jhin",
      rarity: 4,
      tier: 2,
      itemNames: [],
      items: ["TFT_Item_InfinityEdge", "TFT_Item_LastWhisper"],
    });

    expect(items).toEqual(["TFT_Item_InfinityEdge", "TFT_Item_LastWhisper"]);
  });
});

describe("riotParticipantUnitBuilds", () => {
  it("includes name-only Riot unit rows", () => {
    const builds = riotParticipantUnitBuilds({
      placement: 1,
      level: 9,
      last_round: 30,
      time_eliminated: 1700,
      companion: { content_ID: "x", skin_ID: 1, species: "Pet" },
      traits: [],
      augments: [],
      puuid: "p",
      units: [
        { character_id: "", itemNames: [], name: "Ahri", rarity: 3, tier: 2 },
        { character_id: "TFT17_PVE_Minion", itemNames: [], name: "Squid", rarity: 1, tier: 1 },
        { character_id: "TFT17_Aatrox", itemNames: [], name: "Aatrox", rarity: 4, tier: 2 },
      ],
    });

    expect(builds.map((u) => u.name)).toEqual(["Ahri", "Aatrox"]);
    expect(builds[1]?.apiName).toBe("TFT17_Aatrox");
  });
});
