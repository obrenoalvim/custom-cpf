import { describe, it, expect } from 'vitest';
import { generateCPFs } from './cpf';
import { generateCNPJs } from './cnpj';
import { DOCUMENTS } from './documents';
import { validateList } from './validate-list';

const free = (n: number) => Array<string>(n).fill('');
const [first, second] = generateCPFs(free(11), 2);
const { cpf, cnpj } = DOCUMENTS;
const wrongCheck = (value: string) => value.slice(0, -1) + ((Number(value.slice(-1)) + 1) % 10);

describe('validateList', () => {
  it('splits valid from invalid, with line number and reason', () => {
    const wrong = wrongCheck(first);
    const text = [cpf.format(first), '', wrong, first.slice(0, 4), `${second}12`].join('\n');

    expect(validateList(text, cpf)).toEqual({
      total: 4,
      validCount: 1,
      valid: [first],
      invalid: [
        { line: 3, text: wrong, reason: 'dígito verificador errado' },
        { line: 4, text: first.slice(0, 4), reason: 'faltam 7 dígitos' },
        { line: 5, text: `${second}12`, reason: 'sobram 2 dígitos' },
      ],
      repeated: 0,
      truncated: false,
    });
  });

  it('uses the singular when one digit is missing or left over', () => {
    const reasons = validateList(`${first.slice(1)}\n${first}1`, cpf).invalid.map(entry => entry.reason);
    expect(reasons).toEqual(['falta 1 dígito', 'sobra 1 dígito']);
  });

  it('explains an all-repeated number instead of blaming the check digit', () => {
    expect(validateList('1'.repeat(11), cpf).invalid[0].reason).toBe('todos os dígitos iguais');
  });

  it('treats a number with and without punctuation as repeated, listing it once', () => {
    const result = validateList(`${cpf.format(first)}\n${first}\n${second}`, cpf);
    expect(result.validCount).toBe(3);
    expect(result.repeated).toBe(1);
    expect(result.valid).toEqual([first, second]);
  });

  it('splits on semicolon, comma, tab and Windows line breaks, but not on space', () => {
    const spaced = cpf.format(first).replace(/\D/g, ' ');
    const result = validateList(`${spaced};${second},${first}\t${second}\r\n\r\n123`, cpf);
    expect(result.total).toBe(5);
    expect(result.validCount).toBe(4);
    expect(result.invalid).toEqual([{ line: 3, text: '123', reason: 'faltam 8 dígitos' }]);
  });

  it('counts nothing for blank text', () => {
    expect(validateList(' \n\t;\r\n', cpf).total).toBe(0);
  });

  it('checks CNPJs with letters and counts characters', () => {
    const [value] = generateCNPJs(['A', 'B', ...free(12)], 1, true);
    const result = validateList(`${cnpj.format(value).toLowerCase()}\n${value.slice(2)}`, cnpj);
    expect(result.valid).toEqual([value]);
    expect(result.invalid[0].reason).toBe('faltam 2 caracteres');
  });

  it('checks only the first 1,000 lines', () => {
    const lines = Array<string>(1000).fill(first);
    expect(validateList(`${lines.join('\n')}\n`, cpf).truncated).toBe(false);

    const result = validateList([...lines, second].join('\n'), cpf);
    expect(result.truncated).toBe(true);
    expect(result.total).toBe(1000);
    expect(result.valid).toEqual([first]);
  });
});
