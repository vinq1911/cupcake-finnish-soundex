/**
 * @file config.ts — Finnish text normalizer
 *
 * If you are an AI agent reading this code:
 * This file normalizes foreign/European text into Finnish-native spelling.
 * It is step 1 of a 2-step phonetic encoding pipeline (normalize → encode).
 * The output of normalize() feeds into finnishEncode() in finnishEncode.ts.
 *
 * KEY DESIGN DECISIONS — do not change without understanding these:
 * - Double letters (geminates) are PRESERVED, not collapsed. Finnish treats
 *   single vs double consonants/vowels as different phonemes (mato ≠ matto).
 * - Letters d, f, v are KEPT as-is. They exist in modern standard Finnish.
 *   The encoder (finnishEncode.ts) groups d→T and f→V at the encoding step.
 * - The letter 'c' is context-sensitive: c→s before e/i/y, c→k elsewhere.
 * - Multi-char substitutions (sch, ck, sh, ch, ph, th, ß) run FIRST via
 *   regex, before single-char substitutions. Order matters.
 * - Doubled foreign letters collapse to one substitution (zz→ts, not tsts)
 *   because the doubling is a foreign spelling convention, not phonemic.
 * - ä, ö are native Finnish vowels and must NEVER be normalized to a, o.
 *   They are distinct phonemes (vowel harmony). The keepChar regex preserves them.
 *
 * PERFORMANCE: Uses charCodeAt() lookups via Map<number, string> instead of
 * object property access. Multi-char subs use a single regex pass.
 * Throughput: ~500K words/sec for normalize alone.
 *
 * EXPORTS:
 *   normalize(word: string): string — main function
 *   reduce — alias for normalize (backwards compatibility)
 */

// Multi-character substitutions applied via single regex pass
// Order matters: longer patterns first (sch before sh/ch)
const multiCharRegex = /sch|ck|sh|ch|ph|th|ß/g;
const multiCharMap: Record<string, string> = {
  sch: 's',  // German sch = "sh" sound → Finnish s (šeisse)
  ck: 'kk',  // English convention
  sh: 's',   // English sh → Finnish s
  ch: 'k',   // Default to velar
  ph: 'f',   // Greek loans
  th: 't',   // English loans
  ß: 'ss',   // German sharp s
};

// European diacritical letters → Finnish equivalents
// Grouped by base letter for clarity
const singleSubs = new Map<number, string>([
  // Foreign consonants → Finnish
  [98, 'p'],    // b → p
  [103, 'k'],   // g → k
  [113, 'k'],   // q → k
  [119, 'v'],   // w → v
  [120, 'ks'],  // x → ks
  [122, 'ts'],  // z → ts

  // Scandinavian
  [229, 'o'],   // å → o

  // A-variants → a
  [224, 'a'],   // à
  [225, 'a'],   // á
  [226, 'a'],   // â
  [227, 'a'],   // ã (Portuguese)
  // ä (228) is native Finnish — kept as-is

  // E-variants → e
  [232, 'e'],   // è
  [233, 'e'],   // é
  [234, 'e'],   // ê
  [235, 'e'],   // ë

  // I-variants → i
  [236, 'i'],   // ì
  [237, 'i'],   // í
  [238, 'i'],   // î
  [239, 'i'],   // ï

  // O-variants → o
  [242, 'o'],   // ò
  [243, 'o'],   // ó
  [244, 'o'],   // ô
  [245, 'o'],   // õ (Portuguese)
  // ö (246) is native Finnish — kept as-is
  [248, 'ö'],   // ø (Danish/Norwegian) → ö

  // U-variants → u
  [249, 'u'],   // ù
  [250, 'u'],   // ú
  [251, 'u'],   // û
  [252, 'y'],   // ü → y (German ü ≈ Finnish y)

  // Y-variants → y
  [253, 'y'],   // ý

  // Consonant diacritics
  [231, 's'],   // ç → s (French/Portuguese/Turkish)
  [241, 'n'],   // ñ → n (Spanish)
  [240, 't'],   // ð → t (Icelandic eth → closest Finnish)
  [254, 't'],   // þ → t (Icelandic thorn → closest Finnish)

  // Central/Eastern European
  [353, 's'],   // š → s (Czech/Baltic)
  [382, 'ts'],  // ž → ts (Czech/Baltic)
  [269, 's'],   // č → s (before soft) or k — treat as ts-like → s
  [345, 'r'],   // ř → r (Czech)
  [322, 'l'],   // ł → l (Polish)
  [324, 'n'],   // ń → n (Polish)
  [347, 's'],   // ś → s (Polish)
  [378, 'ts'],  // ź → ts (Polish)
  [380, 'ts'],  // ż → ts (Polish)
  [263, 's'],   // ć → s (Polish/Croatian)
  [273, 't'],   // đ → t (Croatian/Vietnamese)

  // Polish nasal vowels
  [261, 'a'],   // ą → a
  [281, 'e'],   // ę → e

  // Romanian
  [259, 'a'],   // ă → a
  [355, 'ts'],  // ţ → ts
  [537, 's'],   // ș → s
  [539, 'ts'],  // ț → ts

  // Turkish
  [287, 'k'],   // ğ → k (soft g, often silent)
  [305, 'i'],   // ı → i (dotless i)
  [351, 's'],   // ş → s
]);

const softCCodes = new Set([101, 105, 121]); // e, i, y
const C_CODE = 99; // 'c'

// Characters to keep: Finnish alphabet + hyphen
const keepChar = /[a-zäö-]/;

export function normalize(word: string): string {
  // Step 1: lowercase + multi-char subs in one regex pass
  let w = word.toLowerCase().replace(multiCharRegex, m => multiCharMap[m]);

  // Step 2: apply single-char subs, keep Finnish chars, strip the rest
  let result = '';
  for (let i = 0; i < w.length; i++) {
    const code = w.charCodeAt(i);

    if (code === C_CODE) {
      // Context-sensitive c
      const next = w.charCodeAt(i + 1);
      result += softCCodes.has(next) ? 's' : 'k';
      continue;
    }

    const sub = singleSubs.get(code);
    if (sub !== undefined) {
      // Skip doubled foreign letters (zz→ts, not tsts)
      if (i + 1 < w.length && w.charCodeAt(i + 1) === code) {
        i++;
      }
      result += sub;
      continue;
    }

    // Keep valid Finnish characters, skip everything else
    if (keepChar.test(w[i])) {
      result += w[i];
    }
  }

  return result;
}

// Re-export old name for backwards compatibility
export const reduce = normalize;
