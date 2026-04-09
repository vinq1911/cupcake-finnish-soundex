import { describe, it, expect } from 'vitest';
import { finnishEncode } from '../finnishEncode';

describe('finnishEncode', () => {
  it('returns [strict, relaxed] tuple', () => {
    const result = finnishEncode('kala');
    expect(result).toHaveLength(2);
    expect(typeof result[0]).toBe('string');
    expect(typeof result[1]).toBe('string');
  });

  it('encodes vowels distinctly', () => {
    expect(finnishEncode('a')[0]).toBe('A');
    expect(finnishEncode('e')[0]).toBe('E');
    expect(finnishEncode('i')[0]).toBe('I');
    expect(finnishEncode('o')[0]).toBe('O');
    expect(finnishEncode('u')[0]).toBe('U');
    expect(finnishEncode('ä')[0]).toBe('Ä');
    expect(finnishEncode('ö')[0]).toBe('Ö');
    expect(finnishEncode('y')[0]).toBe('Y');
  });

  it('preserves vowel length in strict mode', () => {
    expect(finnishEncode('tuli')[0]).not.toBe(finnishEncode('tuuli')[0]);
    expect(finnishEncode('tuli')[0]).toBe('TULI');
    expect(finnishEncode('tuuli')[0]).toBe('TUULI');
  });

  it('collapses vowel length in relaxed mode', () => {
    expect(finnishEncode('tuli')[1]).toBe(finnishEncode('tuuli')[1]);
  });

  it('preserves consonant length in strict mode', () => {
    expect(finnishEncode('mato')[0]).not.toBe(finnishEncode('matto')[0]);
    expect(finnishEncode('mato')[0]).toBe('MATO');
    expect(finnishEncode('matto')[0]).toBe('MATTO');
  });

  it('collapses consonant length in relaxed mode', () => {
    expect(finnishEncode('mato')[1]).toBe(finnishEncode('matto')[1]);
  });

  it('keeps front/back vowel distinction', () => {
    expect(finnishEncode('talo')[0]).not.toBe(finnishEncode('tälö')[0]);
    expect(finnishEncode('suku')[0]).not.toBe(finnishEncode('syky')[0]);
  });

  it('groups d with t', () => {
    expect(finnishEncode('kadun')[0]).toBe(finnishEncode('katun')[0]);
  });

  it('groups f with v', () => {
    expect(finnishEncode('fari')[0]).toBe(finnishEncode('vari')[0]);
  });

  it('encodes nk/ng as NK digraph', () => {
    const [strict] = finnishEncode('anka');
    expect(strict).toBe('ANKA');
    const [strict2] = finnishEncode('anga');
    expect(strict2).toBe('ANKA');
  });

  it('handles empty string', () => {
    expect(finnishEncode('')).toEqual(['', '']);
  });
});
