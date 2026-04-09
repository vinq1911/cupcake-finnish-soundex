import { describe, it, expect } from 'vitest';
import { normalize } from '../config';

describe('normalize', () => {
  it('maps foreign consonants to Finnish equivalents', () => {
    expect(normalize('b')).toBe('p');
    expect(normalize('g')).toBe('k');
    expect(normalize('q')).toBe('k');
    expect(normalize('w')).toBe('v');
    expect(normalize('x')).toBe('ks');
    expect(normalize('z')).toBe('ts');
    expect(normalize('å')).toBe('o');
  });

  it('handles context-sensitive c', () => {
    expect(normalize('ce')).toBe('se');
    expect(normalize('ci')).toBe('si');
    expect(normalize('cy')).toBe('sy');
    expect(normalize('ca')).toBe('ka');
    expect(normalize('co')).toBe('ko');
    expect(normalize('cu')).toBe('ku');
  });

  it('handles multi-character substitutions', () => {
    expect(normalize('sh')).toBe('s');
    expect(normalize('ch')).toBe('k');
    expect(normalize('ph')).toBe('f');
    expect(normalize('th')).toBe('t');
    expect(normalize('ck')).toBe('kk');
    expect(normalize('sch')).toBe('s');
  });

  it('preserves double letters', () => {
    expect(normalize('pulla')).toBe('pulla');
    expect(normalize('munkki')).toBe('munkki');
    expect(normalize('takki')).toBe('takki');
    expect(normalize('aamu')).toBe('aamu');
  });

  it('keeps d, f, v as-is', () => {
    expect(normalize('d')).toBe('d');
    expect(normalize('f')).toBe('f');
    expect(normalize('v')).toBe('v');
    expect(normalize('valo')).toBe('valo');
    expect(normalize('kahvi')).toBe('kahvi');
  });

  it('preserves Finnish vowels including ä, ö', () => {
    expect(normalize('ä')).toBe('ä');
    expect(normalize('ö')).toBe('ö');
    expect(normalize('äiti')).toBe('äiti');
    expect(normalize('pöytä')).toBe('pöytä');
  });

  it('handles full words with foreign letters', () => {
    expect(normalize('pizza')).toBe('pitsa');
    expect(normalize('taxi')).toBe('taksi');
    expect(normalize('Max')).toBe('maks');
    expect(normalize('Quebec')).toBe('kuepek');
  });

  it('collapses doubled foreign letters', () => {
    expect(normalize('buzz')).toBe('puts');
    expect(normalize('jazz')).toBe('jats');
    expect(normalize('bb')).toBe('p');
    expect(normalize('gg')).toBe('k');
    expect(normalize('ww')).toBe('v');
  });

  it('strips non-alphabetic characters except hyphens', () => {
    expect(normalize('hello world')).toBe('hellovorld'); // w→v
    expect(normalize('test123')).toBe('test');
    expect(normalize('a.b,c!')).toBe('apk');
    expect(normalize('meri-lapin')).toBe('meri-lapin');
  });

  it('handles uppercase input', () => {
    expect(normalize('HELSINKI')).toBe('helsinki');
    expect(normalize('ÄITI')).toBe('äiti');
  });

  it('handles empty and whitespace input', () => {
    expect(normalize('')).toBe('');
    expect(normalize('   ')).toBe('');
  });

  it('handles c at end of word', () => {
    expect(normalize('abc')).toBe('apk');
  });

  it('handles multi-char subs in longer words', () => {
    expect(normalize('phosphorus')).toBe('fosforus');
    expect(normalize('thick')).toBe('tikk');
    expect(normalize('school')).toBe('sool');    // sch→s (German "sh" sound)
    expect(normalize('chicken')).toBe('kikken');
  });

  it('normalizes German ß to ss', () => {
    expect(normalize('scheiße')).toBe('seisse');
    expect(normalize('Straße')).toBe('strasse');
    expect(normalize('groß')).toBe('kross');  // g→k
  });

  it('normalizes German ü to y (Finnish front rounded vowel)', () => {
    expect(normalize('München')).toBe('mynken');
    expect(normalize('Müller')).toBe('myller');
    expect(normalize('über')).toBe('yper');
  });

  it('normalizes French/Portuguese diacritics', () => {
    expect(normalize('café')).toBe('kafe');     // f kept as-is in Finnish
    expect(normalize('naïve')).toBe('naive');
    expect(normalize('François')).toBe('fransois'); // f kept as-is
    expect(normalize('São')).toBe('sao');
    expect(normalize('garçon')).toBe('karson');  // g→k, ç→s
  });

  it('normalizes Spanish letters', () => {
    expect(normalize('señor')).toBe('senor');
    expect(normalize('España')).toBe('espana');
    expect(normalize('niño')).toBe('nino');
  });

  it('normalizes Scandinavian letters', () => {
    expect(normalize('Ångström')).toBe('onkström'); // å→o, g→k, ö kept
    expect(normalize('Bjørk')).toBe('pjörk');      // b→p, ø→ö
    expect(normalize('Søren')).toBe('sören');       // ø→ö
  });

  it('normalizes Central/Eastern European letters', () => {
    expect(normalize('Dvořák')).toBe('dvorak');   // d kept as-is, ř→r, á→a
    expect(normalize('Łódź')).toBe('lodts');      // ł→l, ó→o, d kept, ź→ts
    expect(normalize('Wałęsa')).toBe('valesa');   // w→v, ł→l, ę→e
  });

  it('normalizes Icelandic letters', () => {
    expect(normalize('Þór')).toBe('tor');          // þ→t, ó→o
    expect(normalize('Guðmundur')).toBe('kutmundur'); // g→k, ð→t, d kept
  });

  it('normalizes accented a/e/i/o/u variants', () => {
    expect(normalize('à')).toBe('a');
    expect(normalize('á')).toBe('a');
    expect(normalize('â')).toBe('a');
    expect(normalize('è')).toBe('e');
    expect(normalize('é')).toBe('e');
    expect(normalize('ê')).toBe('e');
    expect(normalize('ë')).toBe('e');
    expect(normalize('ì')).toBe('i');
    expect(normalize('í')).toBe('i');
    expect(normalize('î')).toBe('i');
    expect(normalize('ï')).toBe('i');
    expect(normalize('ò')).toBe('o');
    expect(normalize('ó')).toBe('o');
    expect(normalize('ô')).toBe('o');
    expect(normalize('ù')).toBe('u');
    expect(normalize('ú')).toBe('u');
    expect(normalize('û')).toBe('u');
    expect(normalize('ý')).toBe('y');
  });
});
