import { describe, it, expect } from 'vitest';
import { sanitizeInput, validateRegion, validateRiotId, validatePuuid, validateMatchId } from './riot';

describe('Riot API Validation Helpers', () => {
  describe('sanitizeInput', () => {
    it('should trim whitespace', () => {
      expect(sanitizeInput('  test  ')).toBe('test');
    });

    it('should reject control characters', () => {
      expect(() => sanitizeInput('test\n')).toThrow('Input contains invalid characters');
      expect(() => sanitizeInput('test\r')).toThrow('Input contains invalid characters');
      expect(() => sanitizeInput('test\t')).toThrow('Input contains invalid characters');
      expect(() => sanitizeInput('test\x00')).toThrow('Input contains invalid characters');
      expect(() => sanitizeInput('test\x1F')).toThrow('Input contains invalid characters');
      expect(() => sanitizeInput('test\x7F')).toThrow('Input contains invalid characters');
    });
  });

  describe('validateRegion', () => {
    it('should return sanitized region', () => {
      expect(validateRegion('  EUW1  ')).toBe('euw1');
      expect(validateRegion('americas')).toBe('americas');
    });

    it('should throw on invalid region', () => {
      expect(() => validateRegion('invalid')).toThrow('Invalid region');
    });
  });

  describe('validateRiotId', () => {
    it('should return sanitized gameName and tagLine', () => {
      const result = validateRiotId('  Gozling  ', '  Goz  ');
      expect(result).toEqual({ gameName: 'Gozling', tagLine: 'Goz' });
    });

    it('should throw on invalid gameName length', () => {
      expect(() => validateRiotId('', 'Goz')).toThrow('Invalid gameName length');
      expect(() => validateRiotId('A'.repeat(17), 'Goz')).toThrow('Invalid gameName length');
    });

    it('should throw on invalid tagLine length', () => {
      expect(() => validateRiotId('Gozling', '')).toThrow('Invalid tagLine length');
      expect(() => validateRiotId('Gozling', '123456')).toThrow('Invalid tagLine length');
    });
  });

  describe('validatePuuid', () => {
    it('should return sanitized PUUID', () => {
      const validPuuid = 'A'.repeat(78);
      expect(validatePuuid(`  ${validPuuid}  `)).toBe(validPuuid);
    });

    it('should throw on invalid PUUID length', () => {
      expect(() => validatePuuid('short')).toThrow('Invalid PUUID length');
    });

    it('should throw on invalid PUUID format', () => {
      expect(() => validatePuuid('A'.repeat(78) + '!')).toThrow('Invalid PUUID format');
    });
  });

  describe('validateMatchId', () => {
    it('should return sanitized matchId', () => {
      expect(validateMatchId('  EUW1_12345  ')).toBe('EUW1_12345');
    });

    it('should throw on invalid matchId format', () => {
      expect(() => validateMatchId('EUW1-12345')).toThrow('Invalid matchId format');
    });
  });
});
