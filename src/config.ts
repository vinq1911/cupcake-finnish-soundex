/**
 * Finnish text normalizer.
 * Converts foreign spellings to Finnish phonetic equivalents.
 * Preserves double letters (vowel/consonant length is phonemic in Finnish).
 */

// Multi-character substitutions, applied first (order matters: longer patterns first)
const multiCharSubs: [string, string][] = [
  ['sch', 's'],
  ['ck', 'kk'],
  ['sh', 's'],
  ['ch', 'k'],
  ['ph', 'f'],
  ['th', 't'],
];

// Single-character substitutions
const singleCharSubs: Record<string, string> = {
  b: 'p',
  g: 'k',
  q: 'k',
  w: 'v',
  x: 'ks',
  z: 'ts',
  å: 'o',
};

// When a foreign letter is doubled, map to single substitution (zz→ts, not tsts)
const doubledForeignLetters = new Set(Object.keys(singleCharSubs));

// Context-sensitive: c before e/i/y → s, otherwise → k
const softCVowels = new Set(['e', 'i', 'y']);

export function normalize(word: string): string {
  let w = word.toLowerCase().replace(/[^a-zäöåé-]/g, '');

  // Multi-char subs
  for (const [from, to] of multiCharSubs) {
    w = w.split(from).join(to);
  }

  // Single-char subs with context-sensitive 'c'
  const chars = [...w];
  const result: string[] = [];

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];

    if (ch === 'c') {
      const next = chars[i + 1];
      result.push(next && softCVowels.has(next) ? 's' : 'k');
    } else if (ch in singleCharSubs) {
      // Skip doubled foreign letters (zz→ts, not tsts; bb→p, not pp)
      if (chars[i + 1] === ch && doubledForeignLetters.has(ch)) {
        i++; // skip the second one
      }
      result.push(singleCharSubs[ch]);
    } else {
      result.push(ch);
    }
  }

  return result.join('');
}

// Re-export old name for backwards compatibility
export const reduce = normalize;
