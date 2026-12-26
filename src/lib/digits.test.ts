import { describe, it, expect } from 'vitest';
import { spreadDigits } from './digits';

const blank = () => Array<string>(11).fill('');

describe('spreadDigits', () => {
  it('fills all eleven boxes from a formatted CPF and moves focus to the last one', () => {
    const result = spreadDigits(blank(), 0, '111.444.777-35');
    expect(result.cells.join('')).toBe('11144477735');
    expect(result.focus).toBe(10);
  });

  it('starts at the pasted box and focuses the one after the last filled', () => {
    const result = spreadDigits(blank(), 0, '111444777');
    expect(result.cells.join('')).toBe('111444777');
    expect(result.focus).toBe(9);
  });

  it('stops at the last box without overflowing', () => {
    const result = spreadDigits(blank(), 5, '111444777');
    expect(result.cells.slice(5).join('')).toBe('111444');
    expect(result.focus).toBe(10);
  });

  it('places only the characters the rule accepts, uppercased', () => {
    const result = spreadDigits(blank(), 0, '12ab-3', (i, c) => (i < 4 ? /[A-Z0-9]/.test(c) : /\d/.test(c)));
    expect(result.cells.slice(0, 5)).toEqual(['1', '2', 'A', 'B', '3']);
  });

  it('keeps the focus where it was when the text has no digits', () => {
    const result = spreadDigits(blank(), 3, 'abc');
    expect(result.cells.join('')).toBe(blank().join(''));
    expect(result.focus).toBe(3);
  });
});
