import { describe, it, expect } from 'vitest';
import { calculateCnpjCheckDigits, cleanCNPJ, validateCNPJ, formatCNPJ, generateCNPJs } from './cnpj';

describe('calculateCnpjCheckDigits', () => {
  it('computes the check digits for the official alphanumeric example', () => {
    expect(calculateCnpjCheckDigits('12ABC34501DE'.split(''))).toEqual([3, 5]);
  });

  it('computes the check digits for a numeric CNPJ', () => {
    expect(calculateCnpjCheckDigits('112223330001'.split(''))).toEqual([8, 1]);
  });
});

describe('cleanCNPJ', () => {
  it('uppercases and keeps only letters and digits', () => {
    expect(cleanCNPJ('12.abc.345/01de-35')).toBe('12ABC34501DE35');
  });
});

describe('validateCNPJ', () => {
  it('accepts the official alphanumeric example, formatted or not, in any case', () => {
    expect(validateCNPJ('12.ABC.345/01DE-35')).toBe(true);
    expect(validateCNPJ('12abc34501de35')).toBe(true);
  });

  it('accepts a numeric CNPJ', () => {
    expect(validateCNPJ('11.222.333/0001-81')).toBe(true);
  });

  it('rejects a CNPJ with a wrong check digit', () => {
    expect(validateCNPJ('12.ABC.345/01DE-36')).toBe(false);
  });

  it('rejects a letter in the check digits', () => {
    expect(validateCNPJ('11.222.333/0001-8A')).toBe(false);
  });

  it('rejects an all-repeated-character CNPJ even though the checksum passes', () => {
    expect(validateCNPJ('00.000.000/0000-00')).toBe(false);
  });

  it('rejects empty text', () => {
    expect(validateCNPJ('')).toBe(false);
  });
});

describe('formatCNPJ', () => {
  it('formats an alphanumeric CNPJ', () => {
    expect(formatCNPJ('12ABC34501DE35')).toBe('12.ABC.345/01DE-35');
  });
});

describe('generateCNPJs', () => {
  const free = Array<string>(14).fill('');

  it('returns the only CNPJ that matches a fully pinned one', () => {
    expect(generateCNPJs('12ABC34501DE35'.split(''), 10, true)).toEqual(['12ABC34501DE35']);
  });

  it('returns 100 distinct valid CNPJs with numbers only', () => {
    const results = generateCNPJs(free, 100, false);
    expect(results).toHaveLength(100);
    expect(new Set(results).size).toBe(100);
    results.forEach(cnpj => {
      expect(/^\d{14}$/.test(cnpj)).toBe(true);
      expect(validateCNPJ(cnpj)).toBe(true);
    });
  });

  it('returns 100 distinct valid CNPJs with letters', () => {
    const results = generateCNPJs(free, 100, true);
    expect(results).toHaveLength(100);
    expect(new Set(results).size).toBe(100);
    results.forEach(cnpj => expect(validateCNPJ(cnpj)).toBe(true));
    expect(results.some(cnpj => /[A-Z]/.test(cnpj.slice(0, 12)))).toBe(true);
  });

  it('keeps pinned characters, letters included, and fills the rest with numbers when letters are off', () => {
    const pinned = ['1', 'A', ...Array<string>(10).fill(''), '', ''];
    const results = generateCNPJs(pinned, 20, false);
    expect(results).toHaveLength(20);
    results.forEach(cnpj => {
      expect(cnpj.startsWith('1A')).toBe(true);
      expect(/^\d+$/.test(cnpj.slice(2, 12))).toBe(true);
    });
  });
});
