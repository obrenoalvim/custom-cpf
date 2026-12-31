export function spreadDigits(
  cells: string[],
  start: number,
  text: string,
  accepts: (index: number, char: string) => boolean = (_index, char) => /\d/.test(char),
): { cells: string[]; focus: number } {
  const next = [...cells];
  let i = start;
  for (const char of text.toUpperCase()) {
    if (i >= next.length) break;
    if (!accepts(i, char)) continue;
    next[i] = char;
    i++;
  }
  return { cells: next, focus: Math.min(i, next.length - 1) };
}
