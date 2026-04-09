import { normalize } from './config';
import { finnishEncode, FinnishCode } from './finnishEncode';

export { normalize, normalize as reduce } from './config';
export { finnishEncode, FinnishCode } from './finnishEncode';

/**
 * Finnish phonetic soundex.
 * Returns [strict, relaxed] codes.
 *
 * - strict: preserves vowel/consonant length (tuli ≠ tuuli, mato ≠ matto)
 * - relaxed: collapses geminates for typo-tolerant matching (Mikko = Miko)
 */
export default function finnishSoundex(str: string): FinnishCode {
  return finnishEncode(normalize(str));
}
