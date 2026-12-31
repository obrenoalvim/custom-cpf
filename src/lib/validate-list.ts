import type { DocConfig } from './documents';
import { isRepeatedDigits } from './generate';

export const MAX_LINES = 1000;

export interface InvalidEntry {
  line: number;
  text: string;
  reason: string;
}

export interface ListResult {
  total: number;
  validCount: number;
  valid: string[];
  invalid: InvalidEntry[];
  repeated: number;
  truncated: boolean;
}

function invalidReason(value: string, doc: DocConfig): string {
  const difference = value.length - doc.cells;
  const count = Math.abs(difference);
  const units = `${count} ${doc.unit}${count === 1 ? '' : 's'}`;

  if (difference < 0) return `${count === 1 ? 'falta' : 'faltam'} ${units}`;
  if (difference > 0) return `${count === 1 ? 'sobra' : 'sobram'} ${units}`;
  if (isRepeatedDigits(value.split(''))) return `todos os ${doc.unit}s iguais`;
  return 'dígito verificador errado';
}

export function validateList(text: string, doc: DocConfig): ListResult {
  const lines = text.split(/\r\n|\r|\n/);
  const seen = new Set<string>();
  const valid = new Set<string>();
  const invalid: InvalidEntry[] = [];
  let total = 0;
  let validCount = 0;
  let repeated = 0;

  lines.slice(0, MAX_LINES).forEach((content, index) => {
    for (const part of content.split(/[;,\t]/)) {
      const entry = part.trim();
      if (entry === '') continue;

      const value = doc.clean(entry);
      const key = value || entry;
      total++;
      if (seen.has(key)) repeated++;
      seen.add(key);

      if (doc.validate(value)) {
        validCount++;
        valid.add(value);
      } else {
        invalid.push({ line: index + 1, text: entry, reason: invalidReason(value, doc) });
      }
    }
  });

  return {
    total,
    validCount,
    valid: [...valid],
    invalid,
    repeated,
    truncated: lines.slice(MAX_LINES).some(line => line.trim() !== ''),
  };
}
