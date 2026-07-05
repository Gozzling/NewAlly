import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  sanitizeInput,
  validateRegion,
  validateSummonerName,
  validateRiotId,
  validatePuuid,
  validateMatchId,
} from './riot';

// Mock Deno.env
if (typeof (globalThis as any).Deno === 'undefined') {
  (globalThis as any).Deno = {
    env: {
      get: vi.fn().mockReturnValue('mock-api-key'),
    },
  };
}

describe('Riot Validation & Sanitization', () => {
  describe('sanitizeInput', () => {
    it('should trim whitespace', () => {
      expect(sanitizeInput('  hello  ')).toBe('hello');
    });

    it('should reject control characters', () => {
      expect(() => sanitizeInput('hello\x00world')).toThrow('control characters');
      expect(() => sanitizeInput('hello\x1Fworld')).toThrow('control characters');
      expect(() => sanitizeInput('hello\x7Fworld')).toThrow('control characters');
    });

    it('should allow normal characters', () => {
      expect(sanitizeInput('GameName#123')).toBe('GameName#123');
      expect(sanitizeInput('Standard Name 123')).toBe('Standard Name 123');
    });
  });

  describe('validateRegion', () => {
    it('should allow valid regions and continents', () => {
      expect(validateRegion('euw1')).toBe('euw1');
      expect(validateRegion('NA1')).toBe('na1');
      expect(validateRegion('americas')).toBe('americas');
    });

    it('should throw for invalid regions', () => {
      expect(() => validateRegion('invalid')).toThrow('Invalid region');
    });

    it('should sanitize region input', () => {
      expect(validateRegion('  euw1  ')).toBe('euw1');
    });
  });

  describe('validateSummonerName', () => {
    it('should allow valid legacy summoner names', () => {
      expect(validateSummonerName('Hide on bush')).toBe('Hide on bush');
    });

    it('should throw if name too long', () => {
      expect(() => validateSummonerName('a'.repeat(17))).toThrow('summoner name length');
    });

    it('should throw if empty', () => {
      expect(() => validateSummonerName('   ')).toThrow('summoner name length');
    });
  });

  describe('validateRiotId', () => {
    it('should return sanitized gameName and tagLine', () => {
      const result = validateRiotId('  Name  ', '  TAG  ');
      expect(result).toEqual({ gameName: 'Name', tagLine: 'TAG' });
    });

    it('should throw for invalid lengths', () => {
      expect(() => validateRiotId('a'.repeat(17), 'TAG')).toThrow('gameName length');
      expect(() => validateRiotId('Name', '123456')).toThrow('tagLine length');
    });
  });

  describe('validatePuuid', () => {
    it('should return sanitized valid PUUID', () => {
      const puuid = 'abc-123_DEF-456:GHI-789.JKL-012.MNO-345_PQR-678:STU-901_VWX-234.YZA-567'.slice(0, 78);
      // PUUIDs are often base64-ish but can contain some other chars.
      // The current regex is /^[A-Za-z0-9+/=_:-]+$/
      const validPuuid = 'A'.repeat(78);
      expect(validatePuuid(`  ${validPuuid}  `)).toBe(validPuuid);
    });

    it('should throw for invalid format', () => {
      expect(() => validatePuuid('invalid!puuid' + 'A'.repeat(70))).toThrow('Invalid PUUID format');
    });
  });

  describe('validateMatchId', () => {
    it('should return sanitized valid match ID', () => {
      expect(validateMatchId('  EUW1_123456  ')).toBe('EUW1_123456');
    });

    it('should throw for invalid format', () => {
      expect(() => validateMatchId('lower_case_match')).toThrow('matchId format');
    });
  });
});
