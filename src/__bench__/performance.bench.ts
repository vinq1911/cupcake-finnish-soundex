import { bench, describe } from 'vitest';
import { normalize } from '../config';
import { finnishEncode } from '../finnishEncode';
import finnishSoundex from '../index';

// Test data
const shortWords = ['kala', 'tuli', 'vesi', 'maa', 'puu', 'äiti', 'isä', 'ovi'];
const mediumWords = [
  'Helsinki', 'Tampere', 'Virtanen', 'Korhonen', 'Hämäläinen',
  'Mäkinen', 'Järvinen', 'Lehtonen', 'Heikkinen', 'Koskinen',
];
const longWords = [
  'lentokonesuihkuturbiinimoottori',
  'epäjärjestelmällistyttämättömyydellänsäkäänköhän',
  'kolmivaihekilowattituntimittari',
  'peruspalvelulautakunnankokous',
];
const foreignWords = [
  'pizza', 'taxi', 'Quebec', 'Wagner', 'Schmidt', 'phosphorus',
  'chicken', 'school', 'Schwarzenegger', 'Zimbabwe',
];
const mixedBatch = [...shortWords, ...mediumWords, ...longWords, ...foreignWords];

describe('normalize', () => {
  bench('short Finnish words (8 words)', () => {
    for (const w of shortWords) normalize(w);
  });

  bench('medium Finnish names (10 words)', () => {
    for (const w of mediumWords) normalize(w);
  });

  bench('long compound words (4 words)', () => {
    for (const w of longWords) normalize(w);
  });

  bench('foreign words (10 words)', () => {
    for (const w of foreignWords) normalize(w);
  });
});

describe('finnishEncode', () => {
  // Pre-normalize for encoder-only benchmarks
  const shortNorm = shortWords.map(normalize);
  const mediumNorm = mediumWords.map(normalize);
  const longNorm = longWords.map(normalize);

  bench('short words (8 words)', () => {
    for (const w of shortNorm) finnishEncode(w);
  });

  bench('medium words (10 words)', () => {
    for (const w of mediumNorm) finnishEncode(w);
  });

  bench('long compound words (4 words)', () => {
    for (const w of longNorm) finnishEncode(w);
  });
});

describe('finnishSoundex (end-to-end)', () => {
  bench('short words (8 words)', () => {
    for (const w of shortWords) finnishSoundex(w);
  });

  bench('medium names (10 words)', () => {
    for (const w of mediumWords) finnishSoundex(w);
  });

  bench('long compound words (4 words)', () => {
    for (const w of longWords) finnishSoundex(w);
  });

  bench('foreign words (10 words)', () => {
    for (const w of foreignWords) finnishSoundex(w);
  });

  bench('mixed batch (32 words)', () => {
    for (const w of mixedBatch) finnishSoundex(w);
  });

  bench('single short word', () => {
    finnishSoundex('kala');
  });

  bench('single long word', () => {
    finnishSoundex('lentokonesuihkuturbiinimoottori');
  });

  bench('single foreign word', () => {
    finnishSoundex('Schwarzenegger');
  });
});

describe('throughput estimation', () => {
  // 1000-word batch to estimate realistic throughput
  const batch1000 = Array.from({ length: 1000 }, (_, i) => mixedBatch[i % mixedBatch.length]);

  bench('1000 words', () => {
    for (const w of batch1000) finnishSoundex(w);
  });
});
