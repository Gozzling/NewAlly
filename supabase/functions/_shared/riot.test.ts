import { describe, it, expect } from "vitest";
import {
  validateRegion,
  validatePuuid,
  validateMatchId,
  validateRiotId,
  validateSummonerName,
} from "./riot.ts";

describe("Riot API Validation", () => {
  describe("validateRegion", () => {
    it("accepts valid regions", () => {
      expect(validateRegion("euw1")).toBe("euw1");
      expect(validateRegion("NA1")).toBe("na1");
      expect(validateRegion("americas")).toBe("americas");
    });

    it("throws on invalid regions", () => {
      expect(() => validateRegion("invalid")).toThrow("Invalid region");
    });

    it("rejects control characters in region", () => {
      expect(() => validateRegion("euw1\n")).toThrow();
      expect(() => validateRegion("euw1\u0000")).toThrow();
    });
  });

  describe("validatePuuid", () => {
    const validPuuid = "A".repeat(78);

    it("accepts valid PUUIDs", () => {
      expect(() => validatePuuid(validPuuid)).not.toThrow();
    });

    it("rejects control characters in PUUID", () => {
      expect(() => validatePuuid(validPuuid + "\n")).toThrow();
      expect(() => validatePuuid(validPuuid + "\r")).toThrow();
    });

    it("rejects invalid characters in PUUID", () => {
      expect(() => validatePuuid(validPuuid + "!")).toThrow();
    });

    it("rejects too short or too long PUUIDs", () => {
      expect(() => validatePuuid("short")).toThrow("length");
      expect(() => validatePuuid("A".repeat(101))).toThrow("length");
    });
  });

  describe("validateMatchId", () => {
    const validMatchId = "EUW1_123456789";

    it("accepts valid Match IDs", () => {
      expect(() => validateMatchId(validMatchId)).not.toThrow();
    });

    it("rejects control characters in Match ID", () => {
      expect(() => validateMatchId(validMatchId + "\n")).toThrow();
    });

    it("rejects invalid characters in Match ID", () => {
      expect(() => validateMatchId(validMatchId + "@")).toThrow();
    });
  });

  describe("validateRiotId", () => {
    it("accepts valid Riot IDs", () => {
      expect(() => validateRiotId("Player", "EUW")).not.toThrow();
    });

    it("rejects control characters in gameName or tagLine", () => {
      expect(() => validateRiotId("Player\n", "EUW")).toThrow();
      expect(() => validateRiotId("Player", "EUW\n")).toThrow();
    });

    it("rejects too long gameName or tagLine", () => {
      expect(() => validateRiotId("A".repeat(17), "EUW")).toThrow("length");
      expect(() => validateRiotId("Player", "A".repeat(6))).toThrow("length");
    });
  });

  describe("validateSummonerName", () => {
    it("accepts valid summoner names", () => {
      expect(validateSummonerName("ValidName")).toBe("ValidName");
    });

    it("rejects control characters in summoner name", () => {
      expect(() => validateSummonerName("Name\n")).toThrow();
    });

    it("rejects too long summoner names", () => {
      expect(() => validateSummonerName("A".repeat(17))).toThrow("Invalid summoner name");
    });
  });
});
