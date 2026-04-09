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

  it('handles hyphens (resets adjacency)', () => {
    // hyphen resets same-code collapse
    const [strict] = finnishEncode('ala-aste');
    expect(strict).toBe('ALAASTE');
  });

  it('handles unknown characters gracefully', () => {
    // periods/digits are unknown to encoder, reset adjacency
    expect(finnishEncode('a.p')[0]).toBe('AP'); // . resets adjacency
    expect(finnishEncode('...')[0]).toBe('');
    // b is not in consonant map (foreign letter) — skipped
    expect(finnishEncode('b')[0]).toBe('');
  });

  it('collapses adjacent different-letter same-code (strict)', () => {
    // d→T and t→T from different letters should collapse
    expect(finnishEncode('dt')[0]).toBe('T');
    // f→V and v→V from different letters should collapse
    expect(finnishEncode('fv')[0]).toBe('V');
  });

  it('preserves geminate even when preceded by same code', () => {
    // d→T then tt→TT: should produce T then TT
    expect(finnishEncode('dtt')[0]).toBe('TTT');
  });

  it('encodes all consonants', () => {
    expect(finnishEncode('p')[0]).toBe('P');
    expect(finnishEncode('t')[0]).toBe('T');
    expect(finnishEncode('k')[0]).toBe('K');
    expect(finnishEncode('d')[0]).toBe('T');
    expect(finnishEncode('f')[0]).toBe('V');
    expect(finnishEncode('v')[0]).toBe('V');
    expect(finnishEncode('s')[0]).toBe('S');
    expect(finnishEncode('h')[0]).toBe('H');
    expect(finnishEncode('j')[0]).toBe('J');
    expect(finnishEncode('l')[0]).toBe('L');
    expect(finnishEncode('r')[0]).toBe('R');
    expect(finnishEncode('m')[0]).toBe('M');
    expect(finnishEncode('n')[0]).toBe('N');
  });

  it('handles long compound words', () => {
    const [strict, relaxed] = finnishEncode('lentokonesuihkuturbiinimoottori');
    expect(strict.length).toBeGreaterThan(10);
    expect(relaxed.length).toBeLessThanOrEqual(strict.length);
  });

  it('handles triple letters (geminate + single)', () => {
    // aaa = geminate aa then single a collapses (lastStrictCode=A)
    const [strict, relaxed] = finnishEncode('aaa');
    expect(strict).toBe('AA');  // geminate AA, then 3rd A collapses
    expect(relaxed).toBe('A');
  });

  it('nk at end of word', () => {
    expect(finnishEncode('rank')[0]).toBe('RANK');
  });

  it('ng at end of word', () => {
    expect(finnishEncode('rang')[0]).toBe('RANK');
  });

  it('n followed by non-k/g is just N', () => {
    expect(finnishEncode('na')[0]).toBe('NA');
    expect(finnishEncode('nm')[0]).toBe('NM');
  });
});
