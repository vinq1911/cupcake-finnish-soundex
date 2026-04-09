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
});
