import { describe, it, expect } from 'vitest';
import finnishSoundex, { normalize } from '../index';

function strictMatch(a: string, b: string): boolean {
  return finnishSoundex(a)[0] === finnishSoundex(b)[0];
}

function relaxedMatch(a: string, b: string): boolean {
  return finnishSoundex(a)[1] === finnishSoundex(b)[1];
}

function code(w: string) {
  return finnishSoundex(w);
}

describe('Finnish accuracy evaluation', () => {
  // ==========================================================
  // GROUP 1: Foreign spelling variants (should match in BOTH modes)
  // ==========================================================
  describe('foreign spelling variants match (both modes)', () => {
    it('pizza = pitsa', () => {
      expect(strictMatch('pizza', 'pitsa')).toBe(true);
      expect(relaxedMatch('pizza', 'pitsa')).toBe(true);
    });

    it('taxi = taksi (x→ks)', () => {
      expect(strictMatch('taxi', 'taksi')).toBe(true);
    });

    it('Max = Maks', () => {
      expect(strictMatch('Max', 'Maks')).toBe(true);
    });

    it('Ålander = Olander (å→o)', () => {
      expect(strictMatch('Ålander', 'Olander')).toBe(true);
    });

    it('Qatar = Katar (q→k)', () => {
      expect(strictMatch('Qatar', 'Katar')).toBe(true);
    });

    it('Wagner = Vakner (w→v, g→k)', () => {
      expect(strictMatch('Wagner', 'Vakner')).toBe(true);
    });
  });

  // ==========================================================
  // GROUP 2: Geminate pairs — strict DIFFERS, relaxed MATCHES
  // ==========================================================
  describe('geminate pairs: strict ≠, relaxed =', () => {
    const pairs: [string, string, string][] = [
      ['Mikko', 'Miko', 'name variant'],
      ['Pekka', 'Peka', 'name variant'],
      ['Matti', 'Mati', 'name variant'],
      ['takki', 'taki', 'coat vs ?'],
      ['pulla', 'pula', 'bun vs trouble'],
      ['kissa', 'kisa', 'cat vs race'],
      ['linna', 'lina', 'castle vs ?'],
    ];

    it.each(pairs)('%s ≠ %s strict (%s)', (a, b) => {
      expect(strictMatch(a, b)).toBe(false);
    });

    it.each(pairs)('%s = %s relaxed (%s)', (a, b) => {
      expect(relaxedMatch(a, b)).toBe(true);
    });
  });

  // ==========================================================
  // GROUP 3: Vowel harmony — MUST stay distinct (both modes)
  // ==========================================================
  describe('vowel harmony preserved (both modes)', () => {
    it('tuli ≠ tyli (u vs y)', () => expect(strictMatch('tuli', 'tyli')).toBe(false));
    it('suku ≠ syky (u vs y)', () => expect(strictMatch('suku', 'syky')).toBe(false));
    it('koko ≠ kökö (o vs ö)', () => expect(strictMatch('koko', 'kökö')).toBe(false));
    it('pato ≠ pätö (a/o vs ä/ö)', () => expect(strictMatch('pato', 'pätö')).toBe(false));
    it('talo ≠ tälö', () => expect(strictMatch('talo', 'tälö')).toBe(false));
  });

  // ==========================================================
  // GROUP 4: Vowel length — MUST stay distinct in strict
  // ==========================================================
  describe('vowel length preserved (strict mode)', () => {
    it('tuli ≠ tuuli (fire vs wind)', () => expect(strictMatch('tuli', 'tuuli')).toBe(false));
    it('tuli = tuuli (relaxed)', () => expect(relaxedMatch('tuli', 'tuuli')).toBe(true));
  });

  // ==========================================================
  // GROUP 5: Consonant length — MUST stay distinct in strict
  // ==========================================================
  describe('consonant length preserved (strict mode)', () => {
    it('mato ≠ matto (worm vs carpet)', () => expect(strictMatch('mato', 'matto')).toBe(false));
    it('taakka ≠ taka (burden vs back)', () => expect(strictMatch('taakka', 'taka')).toBe(false));
    it('mato = matto (relaxed)', () => expect(relaxedMatch('mato', 'matto')).toBe(true));
  });

  // ==========================================================
  // GROUP 6: Distinct words — should NEVER match
  // ==========================================================
  describe('phonetically distinct words stay distinct', () => {
    const pairs: [string, string][] = [
      ['koira', 'kissa'],
      ['talo', 'palo'],
      ['maa', 'puu'],
      ['vesi', 'tuli'],
      ['kala', 'lintu'],
      ['suomi', 'ruotsi'],
      ['Helsinki', 'Tampere'],
      ['Turku', 'Oulu'],
      ['puuro', 'leipä'],
      ['juusto', 'maito'],
    ];

    it.each(pairs)('%s ≠ %s (strict)', (a, b) => expect(strictMatch(a, b)).toBe(false));
    it.each(pairs)('%s ≠ %s (relaxed)', (a, b) => expect(relaxedMatch(a, b)).toBe(false));
  });

  // ==========================================================
  // GROUP 7: v is preserved (not collapsed to u)
  // ==========================================================
  describe('v is preserved as a real phoneme', () => {
    it('valo ≠ ualo', () => expect(strictMatch('valo', 'ualo')).toBe(false));
    it('kahvi keeps v', () => {
      expect(normalize('kahvi')).toBe('kahvi');
    });
  });

  // ==========================================================
  // GROUP 8: Collision analysis log
  // ==========================================================
  describe('collision analysis (previously all collided)', () => {
    const pairs: [string, string, string, boolean][] = [
      ['tuli', 'tyli', 'fire vs ? (u≠y)', false],
      ['suku', 'syky', 'family vs ? (u≠y)', false],
      ['koko', 'kökö', 'size vs ? (o≠ö)', false],
      ['pato', 'pätö', 'dam vs ? (a≠ä)', false],
      ['tuuli', 'tuli', 'wind vs fire (uu≠u)', false],
      ['taakka', 'taka', 'burden vs back (aa≠a, kk≠k)', false],
      ['matto', 'mato', 'carpet vs worm (tt≠t)', false],
      ['tuuli', 'tyyli', 'wind vs style (uu≠yy, u≠y)', false],
    ];

    it('no false collisions in strict mode', () => {
      let collisions = 0;
      console.log('\n  %-12s %-12s %-8s %-14s %-14s %s', 'WORD A', 'WORD B', 'MATCH?', 'STRICT A', 'STRICT B', 'NOTE');
      console.log('  ' + '-'.repeat(75));
      for (const [a, b, note, shouldMatch] of pairs) {
        const ca = code(a);
        const cb = code(b);
        const m = ca[0] === cb[0];
        if (m) collisions++;
        console.log('  %-12s %-12s %-8s %-14s %-14s %s', a, b, m ? 'YES' : 'no', ca[0], cb[0], note);
        expect(m).toBe(shouldMatch);
      }
      console.log(`\n  False collisions: ${collisions}/${pairs.length} (was 8/8 before fix)`);
    });
  });

  // ==========================================================
  // GROUP 9: Common Finnish names/words audit
  // ==========================================================
  describe('Finnish names and words audit', () => {
    it('log normalize + encode for common words', () => {
      const words = [
        'auto', 'pöytä', 'sänky', 'työpaikka', 'yhdistys',
        'äiti', 'isä', 'poika', 'tyttö', 'valo', 'kahvi',
        'Virtanen', 'Korhonen', 'Nieminen', 'Mäkinen', 'Hämäläinen',
        'Laine', 'Heikkinen', 'Koskinen', 'Järvinen', 'Lehtonen',
      ];

      console.log('\n  %-16s %-16s %-16s %-16s', 'WORD', 'NORMALIZED', 'STRICT', 'RELAXED');
      console.log('  ' + '-'.repeat(65));
      for (const w of words) {
        const norm = normalize(w);
        const [strict, relaxed] = code(w);
        console.log('  %-16s %-16s %-16s %-16s', w, norm, strict, relaxed);
      }
    });
  });
});
