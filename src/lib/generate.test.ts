import { describe, it, expect } from 'vitest';
import { generateCPFs, validateCPF } from './cpf';

const free = (n: number) => Array<string>(n).fill('');

describe('generateCPFs', () => {
  it('returns the only CPF that matches a fully pinned valid number', () => {
    expect(generateCPFs([...'11144477735'], 1)).toEqual(['11144477735']);
    expect(generateCPFs([...'11144477735'], 10)).toEqual(['11144477735']);
  });

  it('returns nothing when the pinned check digits are wrong', () => {
    expect(generateCPFs([...'11144477736'], 1)).toEqual([]);
  });

  it('returns nothing for a fully pinned all-repeated-digit CPF', () => {
    expect(generateCPFs([...'11111111111'], 1)).toEqual([]);
  });

  it('returns the requested count of distinct valid CPFs when many exist', () => {
    const results = generateCPFs(free(11), 100);
    expect(results).toHaveLength(100);
    expect(new Set(results).size).toBe(100);
    results.forEach(cpf => expect(validateCPF(cpf)).toBe(true));
  });

  it('keeps the pinned check digits on every result', () => {
    const pinned = [...free(9), '3', '5'];
    const results = generateCPFs(pinned, 20);
    expect(results).toHaveLength(20);
    results.forEach(cpf => expect(cpf.endsWith('35')).toBe(true));
  });
});
