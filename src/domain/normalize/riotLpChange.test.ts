import { describe, expect, it } from "vitest";
import { parseRiotSkillTreeLpChange, TFT_RANKED_QUEUE_ID } from "./riotLpChange";

describe("parseRiotSkillTreeLpChange", () => {
  it("returns null for non-ranked queues", () => {
    expect(
      parseRiotSkillTreeLpChange(
        { EventSkill_PlacementDelta: 600 },
        1,
        1090,
      ),
    ).toBeNull();
  });

  it("parses 10× scaled gain for top placements", () => {
    expect(
      parseRiotSkillTreeLpChange(
        { EventSkill_PlacementDelta: 600 },
        1,
        TFT_RANKED_QUEUE_ID,
      ),
    ).toBe(60);
  });

  it("parses 10× scaled loss for bottom placements", () => {
    expect(
      parseRiotSkillTreeLpChange(
        { EventSkill_PlacementDelta: -280 },
        6,
        TFT_RANKED_QUEUE_ID,
      ),
    ).toBe(-28);
  });

  it("allows zero LP on 4th", () => {
    expect(
      parseRiotSkillTreeLpChange(
        { EventSkill_PlacementDelta: 0 },
        4,
        TFT_RANKED_QUEUE_ID,
      ),
    ).toBe(0);
  });

  it("parses positive magnitude as loss for bottom placements", () => {
    expect(
      parseRiotSkillTreeLpChange(
        { EventSkill_PlacementDelta: 280 },
        6,
        TFT_RANKED_QUEUE_ID,
      ),
    ).toBe(-28);
  });

  it("finds placement delta via fuzzy skill_tree key", () => {
    expect(
      parseRiotSkillTreeLpChange(
        { "foo.EventSkill_PlacementDelta.bar": 600 },
        1,
        TFT_RANKED_QUEUE_ID,
      ),
    ).toBe(60);
  });
});
