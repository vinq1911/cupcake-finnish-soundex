import { describe, it, expect } from 'vitest';
import finnishSoundex, { normalize, finnishEncode } from '../index';

describe('finnishSoundex (integration)', () => {
  it('pipes normalize → finnishEncode', () => {
    const [strict, relaxed] = finnishSoundex('pizza');
    expect(strict).toBe(finnishSoundex('pitsa')[0]);
    expect(relaxed).toBe(finnishSoundex('pitsa')[1]);
  });

  it('exports normalize and finnishEncode', () => {
    expect(typeof normalize).toBe('function');
    expect(typeof finnishEncode).toBe('function');
  });

  // Foreign spelling variants should match (both modes)
  const foreignPairs: [string, string][] = [
    ['pizza', 'pitsa'],
    ['taxi', 'taksi'],
    ['Max', 'Maks'],
  ];

  it.each(foreignPairs)(
    'foreign match: %s = %s (strict)',
    (a, b) => expect(finnishSoundex(a)[0]).toBe(finnishSoundex(b)[0]),
  );

  // Distinct words should NOT match in strict mode
  const distinctPairs: [string, string][] = [
    ['tuli', 'tuuli'],   // vowel length
    ['mato', 'matto'],   // consonant length
    ['talo', 'tälö'],    // vowel harmony
    ['koira', 'kissa'],
    ['Helsinki', 'Tampere'],
  ];

  it.each(distinctPairs)(
    'strict distinct: %s ≠ %s',
    (a, b) => expect(finnishSoundex(a)[0]).not.toBe(finnishSoundex(b)[0]),
  );

  // Geminate pairs should match in RELAXED mode
  const geminatePairs: [string, string][] = [
    ['Mikko', 'Miko'],
    ['Pekka', 'Peka'],
    ['takki', 'taki'],
    ['pulla', 'pula'],
  ];

  it.each(geminatePairs)(
    'relaxed match: %s = %s',
    (a, b) => expect(finnishSoundex(a)[1]).toBe(finnishSoundex(b)[1]),
  );

  // Geminate pairs should NOT match in STRICT mode
  it.each(geminatePairs)(
    'strict distinct: %s ≠ %s (geminates)',
    (a, b) => expect(finnishSoundex(a)[0]).not.toBe(finnishSoundex(b)[0]),
  );
});
