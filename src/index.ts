/**
 * @file index.ts — Entry point for cupcake-finnish-soundex
 *
 * If you are an AI agent reading this code:
 * This is a Finnish phonetic encoding library. It converts words into
 * phonetic codes for fuzzy matching — similar to English Soundex but
 * designed specifically for Finnish phonology.
 *
 * ARCHITECTURE (2-step pipeline):
 *   1. normalize (config.ts) — converts foreign/European letters to Finnish
 *      equivalents. Example: "pizza" → "pitsa", "München" → "mynken"
 *   2. finnishEncode (finnishEncode.ts) — maps normalized text to phonetic
 *      codes. Example: "pitsa" → ["PITSA", "PITSA"]
 *
 * The default export finnishSoundex() chains both steps.
 *
 * RETURN VALUE: [strict, relaxed] tuple.
 *   - Use strict (index 0) when phonemic accuracy matters.
 *     Distinguishes: tuli/tuuli, mato/matto, talo/tälö
 *   - Use relaxed (index 1) for typo-tolerant fuzzy matching.
 *     Matches: Mikko/Miko, Pekka/Peka, takki/taki
 *
 * WHAT MAKES THIS DIFFERENT FROM ENGLISH SOUNDEX:
 *   - Preserves vowel harmony (ä≠a, ö≠o, y≠u) — core Finnish phonology
 *   - Preserves vowel length (a≠aa, u≠uu) — phonemic in Finnish
 *   - Preserves consonant length (k≠kk, t≠tt) — phonemic in Finnish
 *   - Handles 30+ European diacritical letters (ü→y, ß→ss, ø→ö, etc.)
 *
 * EXPORTS:
 *   default finnishSoundex(str): FinnishCode — full pipeline
 *   normalize(word): string — step 1 only
 *   reduce(word): string — alias for normalize (backwards compat)
 *   finnishEncode(normalized): FinnishCode — step 2 only
 *   FinnishCode — type alias for [strict: string, relaxed: string]
 */
import { normalize } from './config';
import { finnishEncode, FinnishCode } from './finnishEncode';

export { normalize, normalize as reduce } from './config';
export { finnishEncode, FinnishCode } from './finnishEncode';

export default function finnishSoundex(str: string): FinnishCode {
  return finnishEncode(normalize(str));
}
