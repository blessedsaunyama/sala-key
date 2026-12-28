/**
 * Pure, client-side cryptanalysis helpers for the Frequency Analysis workbench.
 * No Node.js APIs are used here so this module is safe to import from client components.
 */

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Expected English letter frequencies in percent (Peter Norvig's corpus). */
export const ENGLISH_FREQUENCY: Readonly<Record<string, number>> = {
  E: 12.70, T: 9.06, A: 8.17, O: 7.51, I: 6.97, N: 6.75, S: 6.33,
  H: 6.09, R: 5.99, D: 4.25, L: 4.03, C: 2.78, U: 2.76, M: 2.41,
  W: 2.36, F: 2.23, G: 2.02, Y: 1.97, P: 1.93, B: 1.49, V: 0.98,
  K: 0.77, J: 0.15, X: 0.15, Q: 0.10, Z: 0.07,
};

export interface LetterFrequency {
  char: string;
  count: number;
  percentage: number;
  englishPercentage: number;
}

export interface RepeatedSequence {
  sequence: string;
  count: number;
  positions: number[];
  distances: number[];
}

export interface KeyLengthCandidate {
  length: number;
  score: number;
}

export interface CaesarGuess {
  shift: number;
  chiSquared: number;
}

export interface AnalysisResult {
  totalChars: number;
  letterCount: number;
  uniqueLetters: number;
  frequencies: LetterFrequency[];
  topLetters: LetterFrequency[];
  indexOfCoincidence: number;
  chiSquared: number;
  repeatedSequences: RepeatedSequence[];
  kasiskiGcd: number;
  kasiskiCandidates: KeyLengthCandidate[];
  periodicIc: Array<{ period: number; avgIc: number }>;
  caesarGuesses: CaesarGuess[];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function indexOfCoincidence(counts: number[], total: number): number {
  if (total < 2) return 0;
  let sum = 0;
  for (const c of counts) sum += c * (c - 1);
  return sum / (total * (total - 1));
}

function chiSquared(counts: number[], total: number): number {
  if (total === 0) return 0;
  let sum = 0;
  for (let i = 0; i < counts.length; i++) {
    const expected = total * (ENGLISH_FREQUENCY[ALPHABET[i]] / 100);
    if (expected > 0) {
      const diff = counts[i] - expected;
      sum += (diff * diff) / expected;
    }
  }
  return sum;
}

function emptyCounts(): number[] {
  return new Array<number>(26).fill(0);
}

function countsForLetters(letters: string): number[] {
  const counts = emptyCounts();
  for (const ch of letters) {
    counts[ch.charCodeAt(0) - 65]++;
  }
  return counts;
}

function findRepeatedSequences(letters: string, size = 3, limit = 6): RepeatedSequence[] {
  if (letters.length < size * 2) return [];
  const occurrences = new Map<string, number[]>();
  for (let i = 0; i <= letters.length - size; i++) {
    const seq = letters.slice(i, i + size);
    const list = occurrences.get(seq);
    if (list) list.push(i);
    else occurrences.set(seq, [i]);
  }

  const results: RepeatedSequence[] = [];
  for (const [sequence, positions] of occurrences) {
    if (positions.length < 2) continue;
    const distances: number[] = [];
    for (let i = 1; i < positions.length; i++) {
      distances.push(positions[i] - positions[i - 1]);
    }
    results.push({ sequence, count: positions.length, positions, distances });
  }

  return results
    .sort((a, b) => b.count - a.count || a.positions[0] - b.positions[0])
    .slice(0, limit);
}

function kasiskiAnalysis(distances: number[]): {
  gcd: number;
  candidates: KeyLengthCandidate[];
} {
  if (distances.length === 0) return { gcd: 0, candidates: [] };
  const commonDivisor = distances.reduce((acc, d) => gcd(acc, d), 0);
  const scored: KeyLengthCandidate[] = [];
  for (let length = 2; length <= 20; length++) {
    const matches = distances.filter((d) => d % length === 0).length;
    const score = matches / distances.length;
    if (score > 0) scored.push({ length, score });
  }
  scored.sort((a, b) => b.score - a.score || a.length - b.length);
  return { gcd: commonDivisor, candidates: scored.filter((c) => c.score >= 0.5).slice(0, 5) };
}

function periodicIcValues(letters: string, maxPeriod = 12): Array<{ period: number; avgIc: number }> {
  const result: Array<{ period: number; avgIc: number }> = [];
  for (let period = 2; period <= maxPeriod; period++) {
    let totalIc = 0;
    let columnsUsed = 0;
    for (let offset = 0; offset < period; offset++) {
      let column = '';
      for (let i = offset; i < letters.length; i += period) column += letters[i];
      if (column.length >= 2) {
        const counts = countsForLetters(column);
        totalIc += indexOfCoincidence(counts, column.length);
        columnsUsed++;
      }
    }
    if (columnsUsed > 0) {
      result.push({ period, avgIc: totalIc / columnsUsed });
    }
  }
  return result.sort((a, b) => b.avgIc - a.avgIc);
}

function caesarRanking(letters: string): CaesarGuess[] {
  if (letters.length < 10) return [];
  const source = countsForLetters(letters);
  const guesses: CaesarGuess[] = [];
  for (let shift = 0; shift < 26; shift++) {
    const counts = emptyCounts();
    for (let i = 0; i < 26; i++) {
      counts[(i - shift + 26) % 26] = source[i];
    }
    guesses.push({ shift, chiSquared: chiSquared(counts, letters.length) });
  }
  return guesses.sort((a, b) => a.chiSquared - b.chiSquared).slice(0, 3);
}

export function lettersOnly(text: string): string {
  let out = '';
  for (const ch of text.toUpperCase()) {
    if (ch >= 'A' && ch <= 'Z') out += ch;
  }
  return out;
}

export function analyzeText(text: string): AnalysisResult {
  const letters = lettersOnly(text);
  const counts = countsForLetters(letters);
  const total = letters.length;
  const frequencies: LetterFrequency[] = ALPHABET.split('').map((char, i) => ({
    char,
    count: counts[i],
    percentage: total > 0 ? (counts[i] / total) * 100 : 0,
    englishPercentage: ENGLISH_FREQUENCY[char],
  }));
  const topLetters = [...frequencies]
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || a.char.localeCompare(b.char))
    .slice(0, 5);

  const repeated = findRepeatedSequences(letters);
  const allDistances = repeated.flatMap((item) => item.distances);
  const kasiski = kasiskiAnalysis(allDistances);

  return {
    totalChars: text.length,
    letterCount: total,
    uniqueLetters: counts.filter((c) => c > 0).length,
    frequencies,
    topLetters,
    indexOfCoincidence: indexOfCoincidence(counts, total),
    chiSquared: chiSquared(counts, total),
    repeatedSequences: repeated,
    kasiskiGcd: kasiski.gcd,
    kasiskiCandidates: kasiski.candidates,
    periodicIc: periodicIcValues(letters),
    caesarGuesses: caesarRanking(letters),
  };
}

/** Human-readable interpretation of the Index of Coincidence. */
export function describeIc(ic: number, letterCount: number): {
  label: string;
  tone: 'good' | 'warn' | 'neutral';
} {
  if (letterCount < 30) return { label: 'Need more letters', tone: 'neutral' };
  if (ic >= 0.058 && ic <= 0.075) return { label: 'English-like (monoalphabetic)', tone: 'good' };
  if (ic > 0.045 && ic < 0.058) return { label: 'Flattened (polyalphabetic / mixed)', tone: 'warn' };
  if (ic <= 0.045) return { label: 'Near-uniform (modern cipher / random)', tone: 'good' };
  return { label: 'Unusual distribution', tone: 'warn' };
}
