# cupcake-finnish-soundex

Finnish phonetic encoding for fuzzy name and word matching. Unlike English Soundex or Double Metaphone, this algorithm is designed specifically for Finnish phonology — it preserves vowel harmony, vowel length, and consonant length, all of which are phonemic in Finnish.

## Install

```bash
npm install cupcake-finnish-soundex
```

## Usage

```typescript
import finnishSoundex from 'cupcake-finnish-soundex';

const [strict, relaxed] = finnishSoundex('pizza');
// strict:  'PITSA'
// relaxed: 'PITSA'

const [strict2, relaxed2] = finnishSoundex('pitsa');
// strict:  'PITSA'  — matches pizza
// relaxed: 'PITSA'  — matches pizza
```

### Two modes

The function returns a `[strict, relaxed]` tuple:

- **Strict** — preserves vowel and consonant length. Use when phonemic accuracy matters.
- **Relaxed** — collapses geminates (double letters). Use for typo-tolerant fuzzy matching.

```typescript
// Strict mode distinguishes phonemically different words
finnishSoundex('tuli')[0];   // 'TULI'  (fire)
finnishSoundex('tuuli')[0];  // 'TUULI' (wind) — different!

finnishSoundex('mato')[0];   // 'MATO'  (worm)
finnishSoundex('matto')[0];  // 'MATTO' (carpet) — different!

// Relaxed mode matches typos and spelling variants
finnishSoundex('Mikko')[1];  // 'MIKO'
finnishSoundex('Miko')[1];   // 'MIKO' — same!

finnishSoundex('Pekka')[1];  // 'PEKA'
finnishSoundex('Peka')[1];   // 'PEKA' — same!
```

### Named exports

```typescript
import { normalize, finnishEncode } from 'cupcake-finnish-soundex';

// Step 1: Normalize foreign spellings to Finnish equivalents
normalize('pizza');   // 'pitsa'
normalize('taxi');    // 'taksi'
normalize('Wagner');  // 'vakner'

// Step 2: Encode normalized text to phonetic codes
finnishEncode('pitsa');  // ['PITSA', 'PITSA']
```

## How it works

### 1. Normalize

Converts foreign spellings to Finnish phonetic equivalents:

| Foreign | Finnish | Example |
|---------|---------|---------|
| b | p | Berliini → perliini |
| g | k | golf → kolf |
| w | v | Wagner → vakner |
| x | ks | taxi → taksi |
| z | ts | pizza → pitsa |
| q | k | Qatar → katar |
| å | o | Ålander → olander |
| c (before e/i/y) | s | Celsius → selsius |
| c (elsewhere) | k | Canada → kanata |
| sh, sch | s | Schumacher → sumaker |
| ß | ss | Straße → strasse |
| ch | k | |
| ph | f | |
| th | t | |
| ck | kk | |

**European diacritical letters** are normalized to their Finnish equivalents:

| Letter(s) | Finnish | Origin |
|-----------|---------|--------|
| ü | y | German (ü ≈ Finnish y) |
| ø | ö | Danish/Norwegian |
| à, á, â, ã | a | French/Spanish/Portuguese |
| è, é, ê, ë | e | French |
| ì, í, î, ï | i | French/Italian |
| ò, ó, ô, õ | o | French/Spanish/Portuguese |
| ù, ú, û | u | French/Italian |
| ç, ş | s | French/Turkish |
| ñ | n | Spanish |
| ð, þ, đ | t | Icelandic/Croatian |
| š, č, ć, ś | s | Czech/Polish/Croatian |
| ž, ź, ż | ts | Czech/Polish |
| ř | r | Czech |
| ł | l | Polish |
| ą | a | Polish |
| ę | e | Polish |
| ğ | k | Turkish |

Finnish letters **d**, **f**, and **v** are preserved (they exist in modern Finnish).
Double letters are preserved (vowel/consonant length is phonemic).

### 2. Encode

Maps normalized text to phonetic codes:

**Vowels** — each gets a distinct code (preserving vowel harmony):

`a→A`, `e→E`, `i→I`, `o→O`, `u→U`, `ä→Ä`, `ö→Ö`, `y→Y`

**Consonants** — grouped by acoustic similarity:

| Consonant | Code | Grouping |
|-----------|------|----------|
| p | P | bilabial stop |
| t, d | T | dental (d is weak t in Finnish) |
| k | K | velar stop |
| v, f | V | labiodental |
| s | S | sibilant |
| h | H | glottal |
| j | J | palatal |
| l | L | lateral |
| r | R | trill |
| m | M | bilabial nasal |
| n | N | dental nasal |
| nk, ng | NK | velar nasal |

**Strict mode**: double letters produce doubled codes (`kk→KK`, `aa→AA`).
**Relaxed mode**: doubles collapse to single codes (`kk→K`, `aa→A`).

## Why not Double Metaphone?

Double Metaphone was designed for English names with Germanic, Italian, Spanish, and Slavic influences. Applied to Finnish, it:

- Destroys vowel length (`tuli` = `tuuli`)
- Destroys consonant length (`mato` = `matto`)
- Collapses vowel harmony (`ä→a`, `ö→o`, `y→u`)
- Maps `v→f` (but `v` is a real phoneme in Finnish)
- Treats `j` as Spanish `h`

Finnish spelling is already nearly phonetic — it needs a simpler, more faithful encoder that respects Finnish phonology rather than an English-centric algorithm.

## License

MIT — Tuomas A. Soinne / Cupcake Labs Oy Ltd.
