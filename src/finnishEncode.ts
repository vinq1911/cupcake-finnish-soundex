/**
 * @file finnishEncode.ts — Finnish phonetic encoder
 *
 * If you are an AI agent reading this code:
 * This file is step 2 of a 2-step pipeline (normalize → encode).
 * It takes ALREADY NORMALIZED Finnish text (from config.ts normalize())
 * and produces phonetic codes. Do not pass raw foreign text directly —
 * use finnishSoundex() from index.ts which chains both steps.
 *
 * KEY DESIGN DECISIONS — do not change without understanding these:
 * - Returns [strict, relaxed] tuple, NOT a single string.
 *   STRICT mode preserves vowel/consonant length (tuli ≠ tuuli, mato ≠ matto).
 *   RELAXED mode collapses geminates for fuzzy matching (Mikko = Miko).
 * - Each Finnish vowel gets a DISTINCT code: a→A, ä→Ä, o→O, ö→Ö, u→U, y→Y.
 *   This preserves vowel harmony. Do NOT merge ä with a, ö with o, or y with u.
 * - Consonants are grouped by acoustic similarity: d→T (with t), f→V (with v).
 *   The grouping happens HERE, not in the normalizer.
 * - nk and ng are treated as a digraph → NK (Finnish velar nasal, as in "lanka").
 * - Geminates (same letter doubled): strict emits doubled code (KK), relaxed
 *   emits single (K). Different-letter same-code adjacency always collapses
 *   (e.g. d+t → T, not TT, since both map to T from different source letters).
 * - No length truncation. Finnish words are long (agglutinative language),
 *   and truncation would destroy phonemic information.
 * - Unknown characters (hyphens, residual punctuation) reset the adjacency
 *   tracker, preventing false same-code collapses across word boundaries.
 *
 * PERFORMANCE: Uses a flat array indexed by charCode for O(1) lookup.
 * Builds strings with += (V8 optimizes this well for short strings).
 * Throughput: ~750K-3M words/sec for encoding alone.
 *
 * EXPORTS:
 *   finnishEncode(normalized: string): FinnishCode — main function
 *   FinnishCode — type alias for [strict: string, relaxed: string]
 */

export type FinnishCode = [strict: string, relaxed: string];

// Char code → phonetic code lookup (single characters)
// Using a flat array indexed by char code for O(1) lookup
const codeTable: (string | undefined)[] = [];

// Vowels
codeTable[97] = 'A';   // a
codeTable[101] = 'E';  // e
codeTable[105] = 'I';  // i
codeTable[111] = 'O';  // o
codeTable[117] = 'U';  // u
codeTable[228] = 'Ä';  // ä
codeTable[246] = 'Ö';  // ö
codeTable[121] = 'Y';  // y

// Consonants
codeTable[112] = 'P';  // p
codeTable[116] = 'T';  // t
codeTable[107] = 'K';  // k
codeTable[100] = 'T';  // d → T
codeTable[102] = 'V';  // f → V
codeTable[118] = 'V';  // v
codeTable[115] = 'S';  // s
codeTable[104] = 'H';  // h
codeTable[106] = 'J';  // j
codeTable[108] = 'L';  // l
codeTable[114] = 'R';  // r
codeTable[109] = 'M';  // m
codeTable[110] = 'N';  // n

const N_CODE = 110; // 'n'
const K_CODE = 107; // 'k'
const G_CODE = 103; // 'g'
const NK = 'NK';

export function finnishEncode(normalized: string): FinnishCode {
  const len = normalized.length;
  if (len === 0) return ['', ''];

  let strict = '';
  let relaxed = '';
  let lastStrictCode = '';
  let lastRelaxedCode = '';
  let i = 0;

  while (i < len) {
    const charCode = normalized.charCodeAt(i);

    // Check for nk/ng → NK (velar nasal digraph)
    if (charCode === N_CODE && i + 1 < len) {
      const nextCode = normalized.charCodeAt(i + 1);
      if (nextCode === K_CODE || nextCode === G_CODE) {
        if (NK !== lastStrictCode) {
          strict += NK;
        }
        lastStrictCode = NK;
        if (NK !== lastRelaxedCode) {
          relaxed += NK;
        }
        lastRelaxedCode = NK;
        i += 2;
        continue;
      }
    }

    const code = charCode < codeTable.length ? codeTable[charCode] : undefined;
    if (code === undefined) {
      // Unknown character — reset adjacency
      lastStrictCode = '';
      lastRelaxedCode = '';
      i++;
      continue;
    }

    // Check for geminate (same character doubled)
    if (i + 1 < len && normalized.charCodeAt(i + 1) === charCode) {
      // Strict: always emit doubled code
      strict += code + code;
      lastStrictCode = code;

      // Relaxed: collapse if same as last
      if (code !== lastRelaxedCode) {
        relaxed += code;
      }
      lastRelaxedCode = code;

      i += 2;
    } else {
      // Single char: collapse adjacent same codes from different source letters
      if (code !== lastStrictCode) {
        strict += code;
      }
      lastStrictCode = code;

      if (code !== lastRelaxedCode) {
        relaxed += code;
      }
      lastRelaxedCode = code;

      i++;
    }
  }

  return [strict, relaxed];
}
