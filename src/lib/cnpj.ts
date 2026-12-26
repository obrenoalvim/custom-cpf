import { generate } from './generate';

const WEIGHTS_1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const WEIGHTS_2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

function charValue(char: string): number {
  return char.charCodeAt(0) - 48;
}

function checkDigit(sum: number): number {
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

export function calculateCnpjCheckDigits(base: string[]): [number, number] {
  const sum1 = base.reduce((acc, char, i) => acc + charValue(char) * WEIGHTS_1[i], 0);
  const digit1 = checkDigit(sum1);

  const sum2 = [...base, String(digit1)].reduce((acc, char, i) => acc + charValue(char) * WEIGHTS_2[i], 0);
  const digit2 = checkDigit(sum2);

  return [digit1, digit2];
}

export function cleanCNPJ(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function validateCNPJ(value: string): boolean {
  const cleanValue = cleanCNPJ(value);

  if (!/^[A-Z0-9]{12}\d{2}$/.test(cleanValue)) return false;
  if (/^(.)\1{13}$/.test(cleanValue)) return false;

  const digits = cleanValue.split('');
  const [expectedDigit1, expectedDigit2] = calculateCnpjCheckDigits(digits.slice(0, 12));

  return parseInt(digits[12]) === expectedDigit1 && parseInt(digits[13]) === expectedDigit2;
}

export function formatCNPJ(value: string): string {
  return cleanCNPJ(value).replace(/^([A-Z0-9]{2})([A-Z0-9]{3})([A-Z0-9]{3})([A-Z0-9]{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

export function generateCNPJs(pinned: string[], count: number, letters: boolean): string[] {
  return generate(pinned, count, {
    alphabet: letters ? '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '0123456789',
    baseLength: 12,
    checkDigits: calculateCnpjCheckDigits,
  });
}
