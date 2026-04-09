/**
 * Finnish phonetic encoder.
 * Produces a phonetic code preserving vowel harmony, vowel length, and consonant length.
 *
 * Two modes:
 * - strict (default): preserves geminate distinction (kk ≠ k, aa ≠ a)
 * - relaxed: collapses geminates for typo-tolerant fuzzy matching
 */

export type FinnishCode = [strict: string, relaxed: string];

// Vowel codes — each Finnish vowel gets a distinct symbol
const vowelCode: Record<string, string> = {
  a: 'A',
  e: 'E',
  i: 'I',
  o: 'O',
  u: 'U',
  ä: 'Ä',
  ö: 'Ö',
  y: 'Y',
};

// Consonant codes — grouped by acoustic similarity
const consonantCode: Record<string, string> = {
  p: 'P',
  t: 'T',
  k: 'K',
  d: 'T',  // weak t in Finnish
  f: 'V',  // groups with v (both labiodental)
  v: 'V',
  s: 'S',
  h: 'H',
  j: 'J',
  l: 'L',
  r: 'R',
  m: 'M',
  n: 'N',
};

const vowelSet = new Set(Object.keys(vowelCode));

export function finnishEncode(normalized: string): FinnishCode {
  const chars = [...normalized.toLowerCase()];
  const strictParts: string[] = [];
  const relaxedParts: string[] = [];
  let lastStrictCode = '';
  let lastRelaxedCode = '';
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    const next = chars[i + 1];
    let code: string | undefined;
    let isGeminate = false;

    // Check for nk/ng → NK (velar nasal)
    if (ch === 'n' && (next === 'k' || next === 'g')) {
      code = 'NK';
      // nk/ng is a digraph, advance past both chars
      pushCode(strictParts, relaxedParts, code, code, false, lastStrictCode, lastRelaxedCode);
      lastStrictCode = code;
      lastRelaxedCode = code;
      i += 2;
      continue;
    }

    // Check for geminate (same letter doubled)
    if (next === ch) {
      isGeminate = true;
    }

    if (vowelSet.has(ch)) {
      code = vowelCode[ch];
    } else if (ch in consonantCode) {
      code = consonantCode[ch];
    } else {
      // Unknown character (hyphen, etc.) — skip, reset adjacency
      lastStrictCode = '';
      lastRelaxedCode = '';
      i++;
      continue;
    }

    if (isGeminate) {
      // Strict: doubled code (KK, AA, etc.)
      // Relaxed: single code (K, A, etc.)
      // For strict: push code twice, but check if first is adjacent-same-code collapse
      const strictCode = code + code;
      const relaxedCode = code;

      // In strict mode: always emit the double (no collapse)
      strictParts.push(strictCode);
      lastStrictCode = code; // last "unit" is the second half

      // In relaxed mode: collapse if same as last
      if (relaxedCode !== lastRelaxedCode) {
        relaxedParts.push(relaxedCode);
      }
      lastRelaxedCode = relaxedCode;

      i += 2; // skip the doubled char
    } else {
      // Single char: collapse adjacent same codes from different source letters
      if (code !== lastStrictCode) {
        strictParts.push(code);
      }
      lastStrictCode = code;

      if (code !== lastRelaxedCode) {
        relaxedParts.push(code);
      }
      lastRelaxedCode = code;

      i++;
    }
  }

  return [strictParts.join(''), relaxedParts.join('')];
}

function pushCode(
  strictParts: string[],
  relaxedParts: string[],
  strictCode: string,
  relaxedCode: string,
  _isGeminate: boolean,
  lastStrict: string,
  lastRelaxed: string,
) {
  if (strictCode !== lastStrict) {
    strictParts.push(strictCode);
  }
  if (relaxedCode !== lastRelaxed) {
    relaxedParts.push(relaxedCode);
  }
}
