export interface GenerateSpec {
  alphabet: string;
  baseLength: number;
  checkDigits: (base: string[]) => [number, number];
}

const EXHAUSTIVE_LIMIT = 100000;
const MAX_ATTEMPTS = 500000;

export function isRepeatedDigits(digits: string[]): boolean {
  return digits.every(d => d === digits[0]);
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function generate(pinned: string[], count: number, spec: GenerateSpec): string[] {
  const { alphabet, baseLength, checkDigits } = spec;
  const base = pinned.slice(0, baseLength);
  const target1 = pinned[baseLength] || null;
  const target2 = pinned[baseLength + 1] || null;
  const freeIndexes = base.map((d, i) => (d ? -1 : i)).filter(i => i >= 0);

  const tryCandidate = (candidate: string[]): string | null => {
    const [digit1, digit2] = checkDigits(candidate);
    if (target1 !== null && target1 !== digit1.toString()) return null;
    if (target2 !== null && target2 !== digit2.toString()) return null;
    const full = [...candidate, digit1.toString(), digit2.toString()];
    return isRepeatedDigits(full) ? null : full.join('');
  };

  if (count <= 0) return [];

  if (alphabet.length ** freeIndexes.length <= EXHAUSTIVE_LIMIT) {
    const total = alphabet.length ** freeIndexes.length;
    const found: string[] = [];
    for (let k = 0; k < total; k++) {
      const candidate = [...base];
      let rem = k;
      for (const idx of freeIndexes) {
        candidate[idx] = alphabet[rem % alphabet.length];
        rem = Math.floor(rem / alphabet.length);
      }
      const result = tryCandidate(candidate);
      if (result) found.push(result);
    }
    return shuffle(found).slice(0, count);
  }

  const results = new Set<string>();
  for (let attempt = 0; attempt < MAX_ATTEMPTS && results.size < count; attempt++) {
    const candidate = [...base];
    for (const idx of freeIndexes) {
      candidate[idx] = alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    const result = tryCandidate(candidate);
    if (result) results.add(result);
  }
  return [...results];
}
