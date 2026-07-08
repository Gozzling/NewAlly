import { describe, it, expect } from 'vitest';
import {
  validateRegion,
  validateRiotId,
  validatePuuid,
  validateMatchId,
  RiotError
} from './riot.ts';

describe('Riot API Validation Helpers', () => {
  describe('validateRegion', () => {
    it('accepts valid regions', () => {
      expect(validateRegion('euw1')).toBe('euw1');
      expect(validateRegion('NA1')).toBe('na1');
      expect(validateRegion('americas')).toBe('americas');
    });

    it('rejects invalid regions', () => {
      expect(() => validateRegion('invalid')).toThrow(RiotError);
      expect(() => validateRegion('')).toThrow(RiotError);
    });
  });

  describe('validateRiotId', () => {
    it('accepts valid Riot IDs and returns sanitized values', () => {
      const result = validateRiotId(' Player ', ' EUW ');
      expect(result).toEqual({ gameName: 'Player', tagLine: 'EUW' });
    });

    it('rejects control characters', () => {
      expect(() => validateRiotId('Player\x00', 'TAG')).toThrow('control characters');
    });

    it('rejects invalid gameName lengths', () => {
      expect(() => validateRiotId('', 'TAG')).toThrow('gameName length');
      expect(() => validateRiotId('A'.repeat(17), 'TAG')).toThrow('gameName length');
    });

    it('rejects invalid tagLine lengths', () => {
      expect(() => validateRiotId('Player', '')).toThrow('tagLine length');
      expect(() => validateRiotId('Player', '123456')).toThrow('tagLine length');
    });
  });

  describe('validatePuuid', () => {
    it('accepts valid PUUIDs and returns sanitized value', () => {
      const validPuuid = ' ' + 'A'.repeat(78) + ' ';
      expect(validatePuuid(validPuuid)).toBe('A'.repeat(78));
    });

    it('rejects invalid PUUID lengths', () => {
      expect(() => validatePuuid('too-short')).toThrow('PUUID length');
      expect(() => validatePuuid('A'.repeat(101))).toThrow('PUUID length');
    });

    it('rejects invalid PUUID characters', () => {
      const invalidPuuid = 'A'.repeat(77) + '!';
      expect(() => validatePuuid(invalidPuuid)).toThrow('PUUID format');
    });
  });

  describe('validateMatchId', () => {
    it('accepts valid match IDs and returns sanitized value', () => {
      expect(validateMatchId(' EUW1_123456789 ')).toBe('EUW1_123456789');
    });

    it('rejects invalid match ID formats', () => {
      expect(() => validateMatchId('euw1_12345')).toThrow('matchId format'); // lowercase not allowed by regex
      expect(() => validateMatchId('EUW1-12345')).toThrow('matchId format');
    });
  });
});
