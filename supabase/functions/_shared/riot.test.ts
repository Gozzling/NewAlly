import { describe, expect, it } from "vitest";
import {
  sanitizeInput,
  validateRegion,
  validateRiotId,
  validateSummonerName,
  validatePuuid,
  validateMatchId,
  RiotError
} from "./riot.ts";

describe("Riot API Validation Helpers", () => {
  describe("sanitizeInput", () => {
    it("trims whitespace", () => {
      expect(sanitizeInput("  hello  ")).toBe("hello");
    });

    it("throws on control characters", () => {
      expect(() => sanitizeInput("hello\x00world")).toThrow(RiotError);
      expect(() => sanitizeInput("hello\x1Fworld")).toThrow(RiotError);
      expect(() => sanitizeInput("hello\x7Fworld")).toThrow(RiotError);
    });

    it("allows normal characters", () => {
      expect(sanitizeInput("Hello#123")).toBe("Hello#123");
    });
  });

  describe("validateRegion", () => {
    it("accepts valid regions and continents", () => {
      expect(validateRegion("euw1")).toBe("euw1");
      expect(validateRegion("EUW1")).toBe("euw1");
      expect(validateRegion("americas")).toBe("americas");
    });

    it("throws on invalid regions", () => {
      expect(() => validateRegion("invalid")).toThrow(RiotError);
      expect(() => validateRegion("..")).toThrow(RiotError);
    });
  });

  describe("validateRiotId", () => {
    it("accepts valid Riot IDs", () => {
      expect(validateRiotId("Player", "TAG")).toEqual({ gameName: "Player", tagLine: "TAG" });
    });

    it("throws on invalid lengths", () => {
      expect(() => validateRiotId("", "TAG")).toThrow(RiotError);
      expect(() => validateRiotId("TooLongGameNameIsTooLong", "TAG")).toThrow(RiotError);
      expect(() => validateRiotId("Player", "TOOLONG")).toThrow(RiotError);
    });
  });

  describe("validateSummonerName", () => {
    it("accepts valid names", () => {
      expect(validateSummonerName("Summoner")).toBe("Summoner");
    });

    it("throws on invalid length", () => {
      expect(() => validateSummonerName("ThisNameIsWayTooLongForSummonerName")).toThrow(RiotError);
    });
  });

  describe("validatePuuid", () => {
    it("accepts valid PUUIDs", () => {
      const validPuuid = "A".repeat(78);
      expect(validatePuuid(validPuuid)).toBe(validPuuid);
    });

    it("throws on invalid format or length", () => {
      expect(() => validatePuuid("short")).toThrow(RiotError);
      expect(() => validatePuuid("A".repeat(78) + "!")).toThrow(RiotError);
    });
  });

  describe("validateMatchId", () => {
    it("accepts valid Match IDs", () => {
      expect(validateMatchId("EUW1_123456789")).toBe("EUW1_123456789");
    });

    it("throws on invalid format", () => {
      expect(() => validateMatchId("invalid-id")).toThrow(RiotError);
    });
  });
});
