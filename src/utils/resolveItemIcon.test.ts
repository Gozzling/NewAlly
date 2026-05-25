import { describe, expect, it } from "vitest";
import {
  buildRosterItemIconIndex,
  findRosterItemEntry,
  resolveMatchItem,
} from "./resolveItemIcon";

const ENTRIES = [
  {
    name: "Infinity Edge",
    apiName: "TFT_Item_InfinityEdge",
    iconUrl: "https://cdn.example/infinity.png",
  },
  {
    name: "Flickerblades",
    apiName: "TFT_Item_Artifact_NavoriFlickerblades",
    iconUrl: "https://cdn.example/flicker.png",
  },
] as const;

describe("resolveMatchItem", () => {
  const index = buildRosterItemIconIndex(ENTRIES);

  it("matches spaced display names from Riot ids", () => {
    const hit = findRosterItemEntry("InfinityEdge", ENTRIES, index);
    expect(hit?.name).toBe("Infinity Edge");
  });

  it("matches artifact api tail segments", () => {
    const hit = findRosterItemEntry("NavoriFlickerblades", ENTRIES, index);
    expect(hit?.name).toBe("Flickerblades");
  });

  it("returns CDN icon with local fallback", () => {
    const resolved = resolveMatchItem("InfinityEdge", index, ENTRIES);
    expect(resolved.guideName).toBe("Infinity Edge");
    expect(resolved.iconUrl).toContain("cdn.example");
    expect(resolved.fallbackIconUrl).toContain("/item-icons/");
  });

  it("resolves legacy Riot apiName tails via aliases", () => {
    const legacyEntries = [
      ...ENTRIES,
      {
        name: "Edge of Night",
        apiName: "TFT_Item_GuardianAngel",
        iconUrl: "https://cdn.example/eon.png",
      },
    ] as const;
    const legacyIndex = buildRosterItemIconIndex(legacyEntries);
    const hit = findRosterItemEntry("GuardianAngel", legacyEntries, legacyIndex);
    expect(hit?.name).toBe("Edge of Night");
  });
});
