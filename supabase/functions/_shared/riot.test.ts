import { describe, it, expect, vi } from 'vitest';
import {
  validateSummonerName,
  validateRiotId,
  validatePuuid,
  validateMatchId,
  validateRegion,
  RiotError
} from './riot';

describe('Riot API Input Validation', () => {
  describe('validateSummonerName', () => {
    it('should allow valid summoner names', () => {
      expect(validateSummonerName('Sturdy')).toBe('Sturdy');
      expect(validateSummonerName('  Hide on bush  ')).toBe('Hide on bush');
    });

    it('should reject control characters', () => {
      expect(() => validateSummonerName('Sturdy\n')).toThrow(RiotError);
      expect(() => validateSummonerName('Sturdy\x00')).toThrow(RiotError);
    });

    it('should reject names that are too long', () => {
      expect(() => validateSummonerName('A'.repeat(17))).toThrow(RiotError);
    });

    it('should reject empty names', () => {
      expect(() => validateSummonerName('')).toThrow(RiotError);
      expect(() => validateSummonerName('   ')).toThrow(RiotError);
    });
  });

  describe('validateRiotId', () => {
    it('should allow valid Riot IDs and return sanitized values', () => {
      const result = validateRiotId('Player ', ' TAG ');
      expect(result).toEqual({ gameName: 'Player', tagLine: 'TAG' });
    });

    it('should reject control characters in gameName or tagLine', () => {
      expect(() => validateRiotId('Player\r', 'TAG')).toThrow(RiotError);
      expect(() => validateRiotId('Player', 'TAG\t')).toThrow(RiotError);
    });

    it('should reject invalid lengths', () => {
      expect(() => validateRiotId('A'.repeat(17), 'TAG')).toThrow(RiotError);
      expect(() => validateRiotId('Player', '123456')).toThrow(RiotError);
    });
  });

  describe('validatePuuid', () => {
    it('should allow valid PUUIDs', () => {
      const validPuuid = 'A'.repeat(78);
      expect(validatePuuid(validPuuid)).toBe(validPuuid);
    });

    it('should reject control characters', () => {
      expect(() => validatePuuid('A'.repeat(77) + '\n')).toThrow(RiotError);
    });

    it('should reject invalid format', () => {
      expect(() => validatePuuid('!'.repeat(78))).toThrow(RiotError);
    });
  });

  describe('validateMatchId', () => {
    it('should allow valid match IDs', () => {
      expect(validateMatchId('EUW1_12345')).toBe('EUW1_12345');
    });

    it('should reject control characters', () => {
      expect(() => validateMatchId('EUW1_12345\n')).toThrow(RiotError);
    });
  });

  describe('validateRegion', () => {
    it('should allow valid regions', () => {
      expect(validateRegion('euw1')).toBe('euw1');
      expect(validateRegion('Americas')).toBe('americas');
    });

    it('should reject control characters', () => {
      expect(() => validateRegion('euw1\r')).toThrow(RiotError);
    });

    it('should reject invalid regions', () => {
      expect(() => validateRegion('invalid')).toThrow(RiotError);
    });
  });
});
