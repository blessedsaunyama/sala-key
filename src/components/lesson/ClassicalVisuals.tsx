'use client';

import { useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StepPlayer, type AnimationStep } from '@/components/lesson/StepPlayer';
import {
  BadgePill,
  Box,
  CodeRibbon,
  FlowArrow,
  LetterTile,
  Legend,
  MONO,
  SectionLabel,
  Stage,
  TONE_STYLES,
  type VisualTone,
} from '@/components/lesson/visual-parts';
import { ALPHABET, analyzeText, ENGLISH_FREQUENCY, lettersOnly } from '@/lib/analysis';
import { SAMPLE_CAESAR_CIPHERTEXT, SAMPLE_VIGENERE_CIPHERTEXT } from '@/lib/samples';
import { cn } from '@/lib/utils';

function shiftChar(ch: string, shift: number): string {
  const code = ch.charCodeAt(0);
  const base = code >= 65 && code <= 90 ? 65 : code >= 97 && code <= 122 ? 97 : -1;
  if (base < 0) return ch;
  return String.fromCharCode(((code - base + shift + 26) % 26) + base);
}

function shiftText(text: string, shift: number): string {
  return Array.from(text, (ch) => shiftChar(ch, shift)).join('');
}

function vigenereTransform(text: string, key: string, decrypt = false): string {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, '');
  if (!cleanKey) return text;
  let k = 0;
  return Array.from(text, (ch) => {
    const code = ch.charCodeAt(0);
    const base = code >= 65 && code <= 90 ? 65 : code >= 97 && code <= 122 ? 97 : -1;
    if (base < 0) return ch;
    const keyShift = cleanKey.charCodeAt(k % cleanKey.length) - 65;
    k++;
    const offset = decrypt ? -keyShift : keyShift;
    return String.fromCharCode(((code - base + offset + 26) % 26) + base);
  }).join('');
}

function chiSquaredForColumn(column: string, shift: number): number {
  const counts = new Array<number>(26).fill(0);
  for (const ch of column) {
    counts[(ch.charCodeAt(0) - 65 - shift + 26) % 26]++;
  }
  let chi = 0;
  for (let i = 0; i < 26; i++) {
    const expected = column.length * (ENGLISH_FREQUENCY[ALPHABET[i]] / 100);
    if (expected > 0) chi += ((counts[i] - expected) ** 2) / expected;
  }
  return chi;
}

function crackVigenere(ciphertext: string): { period: number; key: string; plaintext: string } {
  const letters = lettersOnly(ciphertext);
  const ic = analyzeText(ciphertext).periodicIc;
  const peak = ic.find((entry) => entry.avgIc > 0.055 && entry.period <= 16);
  const period = peak?.period ?? 5;
  let key = '';
  for (let k = 0; k < period; k++) {
    let column = '';
    for (let i = k; i < letters.length; i += period) column += letters[i];
    let bestShift = 0;
    let bestScore = Infinity;
    for (let s = 0; s < 26; s++) {
      const score = chiSquaredForColumn(column, s);
      if (score < bestScore) {
        bestScore = score;
        bestShift = s;
      }
    }
    key += ALPHABET[bestShift];
  }
  return { period, key, plaintext: vigenereTransform(ciphertext.slice(0, 190), key, true) };
}

/* -------------------------------------------------------------------------- */
/* Caesar                                                                      */
/* -------------------------------------------------------------------------- */

function CaesarWheel() {
  const cx = 180;
  const cy = 160;
  const highlighted = new Set([4, 7, 11, 14]);
  return (
    <div className="flex flex-col items-center gap-3">
      <SectionLabel>One alphabet rotated by 3 places</SectionLabel>
      <svg viewBox="0 0 360 320" className="w-full max-w-[380px]" role="img" aria-label="Caesar alphabet wheel with a shift of 3">
        <circle cx={cx} cy={cy} r="132" fill="none" className="stroke-border" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r="94" fill="none" className="stroke-border" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r="48" fill="hsl(var(--primary) / 0.10)" className="sk-pulse" />
        {ALPHABET.split('').map((plain, i) => {
          const angle = ((-90 + (i * 360) / 26) * Math.PI) / 180;
          const x1 = cx + Math.cos(angle) * 96;
          const y1 = cy + Math.sin(angle) * 96;
          const x2 = cx + Math.cos(angle) * 128;
          const y2 = cy + Math.sin(angle) * 128;
          const cipher = ALPHABET[(i + 3) % 26];
          const active = highlighted.has(i);
          return (
            <g key={plain}>
              <line
                x1={x1} y1={y1} x2={x2} y2={y2}
                className={active ? 'text-primary sk-flow' : 'stroke-border'}
                stroke="currentColor"
                strokeWidth={active ? 2 : 1}
              />
              <text
                x={cx + Math.cos(angle) * 82}
                y={cy + Math.sin(angle) * 82 + 4}
                textAnchor="middle"
                className={active ? 'fill-primary font-bold' : 'fill-muted-foreground'}
                fontSize="13"
                fontFamily="monospace"
              >
                {plain}
              </text>
              <text
                x={cx + Math.cos(angle) * 143}
                y={cy + Math.sin(angle) * 143 + 4}
                textAnchor="middle"
                className={active ? 'fill-foreground font-bold' : 'fill-muted-foreground'}
                fontSize="13"
                fontFamily="monospace"
              >
                {cipher}
              </text>
            </g>
          );
        })}
        <text x={cx} y={cy - 4} textAnchor="middle" className="fill-primary font-bold" fontSize="18">+3</text>
        <text x={cx} y={cy + 14} textAnchor="middle" className="fill-muted-foreground" fontSize="10">mod 26</text>
      </svg>
      <p className="text-xs text-muted-foreground text-center">
        Inner ring: plaintext · Outer ring: ciphertext · Highlighted: E→H, H→K, L→O, O→R
      </p>
    </div>
  );
}

function CaesarRails() {
  return (
    <Stage>
      <SectionLabel>Map every letter to the one 3 places later</SectionLabel>
      <div className="flex flex-wrap gap-1">
        {ALPHABET.split('').map((ch, i) => (
          <LetterTile key={ch} char={ch} tone={[4, 7, 11, 14].includes(i) ? 'primary' : 'neutral'} className="h-7 w-7 text-xs" />
        ))}
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="font-mono">shift +3 ↓</span>
        <div className="h-px flex-1 bg-border" />
      </div>
      <div className="flex flex-wrap gap-1">
        {ALPHABET.split('').map((_, i) => (
          <LetterTile
            key={i}
            char={ALPHABET[(i + 3) % 26]}
            tone={[4, 7, 11, 14].includes(i) ? 'teal' : 'neutral'}
            className="h-7 w-7 text-xs"
          />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
        {[['H', 'K', 'primary'], ['E', 'H', 'teal'], ['L', 'O', 'amber'], ['O', 'R', 'rose']].map(([p, c, tone]) => (
          <div key={`${p}-${c}`} className={cn('flex items-center justify-center gap-2 rounded-lg border px-2 py-2', TONE_STYLES[tone as VisualTone])}>
            <span className="font-mono text-base font-bold">{p}</span>
            <span className="text-xs">→</span>
            <span className="font-mono text-base font-bold">{c}</span>
            <span className="text-[10px] opacity-75">({(ALPHABET.indexOf(p) + 3) % 26})</span>
          </div>
        ))}
      </div>
    </Stage>
  );
}

function CaesarEncrypt() {
  const plain = 'HELLO WORLD';
  const cipher = 'KHOOR ZRUOG';
  const tones: Record<string, VisualTone> = { H: 'primary', E: 'teal', L: 'amber', O: 'rose', W: 'primary', R: 'teal', D: 'amber', ' ': 'neutral', K: 'primary', Z: 'rose' };
  return (
    <Stage>
      <SectionLabel>Encrypt letter by letter</SectionLabel>
      <div className="flex flex-wrap items-center gap-1">
        {plain.split('').map((ch, i) => (
          <LetterTile key={`p${i}`} char={ch === ' ' ? '␣' : ch} tone={tones[ch] ?? 'neutral'} />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <FlowArrow />
        <BadgePill tone="primary">+3 mod 26</BadgePill>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {cipher.split('').map((ch, i) => (
          <LetterTile key={`c${i}`} char={ch === ' ' ? '␣' : ch} tone={tones[plain[i]] ?? 'neutral'} className="sk-pop" />
        ))}
      </div>
      <CodeRibbon>
        H(7) + 3 = 10 → K · E(4) + 3 = 7 → H · L(11) + 3 = 14 → O · O(14) + 3 = 17 → R
      </CodeRibbon>
      <p className="text-xs text-muted-foreground">Spaces, case and punctuation stay untouched — only A–Z letters move.</p>
    </Stage>
  );
}

function CaesarCrack() {
  const guesses = analyzeText(SAMPLE_CAESAR_CIPHERTEXT).caesarGuesses.slice(0, 5);
  const maxChi = Math.max(...guesses.map((g) => g.chiSquared));
  return (
    <Stage>
      <SectionLabel>Only 25 keys — brute force + English letter frequencies</SectionLabel>
      <div className="space-y-2">
        {guesses.map((guess, idx) => (
          <div key={guess.shift} className={cn('flex items-center gap-3 rounded-lg border px-3 py-2', idx === 0 ? 'border-emerald-500/40 bg-emerald-500/10 sk-glow' : 'bg-muted/30')}>
            <BadgePill tone={idx === 0 ? 'teal' : 'neutral'}>shift {guess.shift}</BadgePill>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-border">
              <div
                className={cn('h-full rounded-full sk-transition', idx === 0 ? 'bg-emerald-500' : 'bg-primary/50')}
                style={{ width: `${Math.max(8, 100 - (guess.chiSquared / maxChi) * 92)}%` }}
              />
            </div>
            <span className="font-mono text-[11px] text-muted-foreground w-16 text-right">
              χ² {guess.chiSquared.toFixed(0)}
            </span>
          </div>
        ))}
      </div>
      <CodeRibbon className="border-emerald-500/40 text-emerald-700 dark:text-emerald-300">
        shift 7 → &ldquo;Cryptography is the practice and study of techniques…&rdquo;
      </CodeRibbon>
      <p className="text-xs text-muted-foreground">
        Lower chi-squared means the shifted letter frequencies match English best. Al-Kindi discovered this trick in 9th-century Baghdad.
      </p>
    </Stage>
  );
}

function CaesarPlayground() {
  const [text, setText] = useState('HELLO WORLD');
  const [shift, setShift] = useState(3);
  const [direction, setDirection] = useState<'encrypt' | 'decrypt'>('encrypt');
  const result = shiftText(text, direction === 'decrypt' ? -shift : shift);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">Try it yourself</p>
        <div className="flex gap-1.5">
          <Button variant={direction === 'encrypt' ? 'default' : 'outline'} size="sm" onClick={() => setDirection('encrypt')}>Encrypt</Button>
          <Button variant={direction === 'decrypt' ? 'default' : 'outline'} size="sm" onClick={() => setDirection('decrypt')}>Decrypt</Button>
          <Button variant="outline" size="sm" onClick={() => { setShift(13); setDirection('encrypt'); }}>ROT13</Button>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="caesar-input">Your text</Label>
          <Input id="caesar-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={180} placeholder="Type a message…" className="font-mono" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="caesar-shift">Shift: <span className="font-mono text-primary">{shift}</span></Label>
          <input
            id="caesar-shift"
            type="range"
            min={1}
            max={25}
            value={shift}
            onChange={(e) => setShift(Number(e.target.value))}
            className="w-full accent-[hsl(var(--primary))] mt-2.5"
          />
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">{direction === 'encrypt' ? 'Ciphertext' : 'Plaintext'}</p>
        <CodeRibbon className="min-h-[44px] flex items-center text-sm">{result || '—'}</CodeRibbon>
      </div>
    </div>
  );
}

export function CaesarVisual() {
  const steps: AnimationStep[] = [
    { title: 'The Caesar wheel', caption: 'A single shift rotates the whole alphabet. Every plaintext letter points to the letter 3 places ahead on the outer ring.', render: () => <CaesarWheel /> },
    { title: 'Two alphabet rails', caption: 'Writing the shifted alphabet underneath gives a lookup table: find the plaintext letter on top and read the ciphertext below.', render: () => <CaesarRails /> },
    { title: 'Encrypt HELLO WORLD', caption: 'Add 3 to each letter position (A = 0 … Z = 25), wrapping from Z back to A. Non-letters pass straight through.', render: () => <CaesarEncrypt /> },
    { title: 'Break all 25 shifts in an instant', caption: 'A fixed shift preserves English letter-frequency peaks. Scoring every shift against English frequencies immediately exposes shift 7.', render: () => <CaesarCrack /> },
  ];
  return <StepPlayer steps={steps} label="Caesar cipher step-by-step animation"><CaesarPlayground /></StepPlayer>;
}

/* -------------------------------------------------------------------------- */
/* Vigenère                                                                    */
/* -------------------------------------------------------------------------- */

const VIG_PLAIN = 'ATTACKATDAWN';
const VIG_KEY = 'LEMONLEMONLE';
const VIG_CIPHER = 'LXFOPVEFRNHR';

function VigenereAlign() {
  return (
    <Stage>
      <SectionLabel>Repeat the keyword over letters only</SectionLabel>
      <div className="overflow-x-auto pb-1">
        <div className="min-w-max space-y-3">
          <div className="flex items-center gap-3">
            <span className="w-20 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Plaintext</span>
            <div className="flex gap-1">{VIG_PLAIN.split('').map((ch, i) => <LetterTile key={i} char={ch} tone="neutral" />)}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-20 text-xs font-semibold uppercase tracking-wider text-primary">Key</span>
            <div className="flex gap-1">{VIG_KEY.split('').map((ch, i) => <LetterTile key={i} char={ch} tone={i < 5 ? 'primary' : 'teal'} className="sk-pop" />)}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-20 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cipher</span>
            <div className="flex gap-1">{VIG_CIPHER.split('').map((ch, i) => <LetterTile key={i} char={ch} tone="amber" />)}</div>
          </div>
        </div>
      </div>
      <Legend items={[{ tone: 'primary', label: 'First key cycle: LEMON' }, { tone: 'teal', label: 'Repeated cycle' }, { tone: 'amber', label: 'Ciphertext' }]} />
      <p className="text-xs text-muted-foreground">Spaces and punctuation are kept unchanged and do not advance the keyword.</p>
    </Stage>
  );
}

function VigenereMath() {
  const examples = [
    { p: 'A', pv: 0, k: 'L', kv: 11, c: 'L', cv: 11, tone: 'primary' as VisualTone },
    { p: 'T', pv: 19, k: 'E', kv: 4, c: 'X', cv: 23, tone: 'teal' as VisualTone },
    { p: 'T', pv: 19, k: 'M', kv: 12, c: 'F', cv: 5, tone: 'amber' as VisualTone },
  ];
  return (
    <Stage>
      <SectionLabel>Polyalphabetic substitution: a different Caesar shift per letter</SectionLabel>
      <CodeRibbon className="text-center text-sm font-semibold text-primary">
        C = (P + shift(K)) mod 26 &nbsp;·&nbsp; P = (C − shift(K)) mod 26
      </CodeRibbon>
      <div className="grid gap-3 sm:grid-cols-3">
        {examples.map((ex) => (
          <div key={`${ex.p}-${ex.k}`} className={cn('rounded-lg border p-3 text-center space-y-2', TONE_STYLES[ex.tone])}>
            <div className="flex items-center justify-center gap-2 font-mono text-base font-bold">
              <span>{ex.p}({ex.pv})</span><span className="opacity-60">+</span><span>{ex.k}({ex.kv})</span>
            </div>
            <div className="text-xs opacity-80">= {ex.pv + ex.kv}{ex.pv + ex.kv >= 26 ? ` − 26 = ${ex.cv}` : ''} mod 26</div>
            <div className="font-mono text-lg font-bold sk-pop">→ {ex.c}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground text-center">
        The same plaintext letter &ldquo;T&rdquo; becomes &ldquo;X&rdquo; in one position and &ldquo;F&rdquo; in another — that is what flattens English frequencies.
      </p>
    </Stage>
  );
}

function VigenereTableau() {
  const keyShifts = [11, 4, 12, 14, 13];
  const columns = VIG_PLAIN.split('');
  return (
    <Stage>
      <SectionLabel>A slice of the 26 × 26 tabula recta (first key cycle)</SectionLabel>
      <div className="overflow-x-auto">
        <table className="border-collapse font-mono text-xs">
          <thead>
            <tr>
              <th className="p-1.5 text-muted-foreground">K \ P</th>
              {columns.map((p, i) => <th key={i} className="p-1.5 text-foreground font-bold">{p}</th>)}
            </tr>
          </thead>
          <tbody>
            {keyShifts.map((shift, row) => (
              <tr key={row}>
                <th className="p-1.5 text-primary font-bold">{ALPHABET[shift]}<span className="text-[10px] opacity-70">+{shift}</span></th>
                {columns.map((p, col) => {
                  const result = ALPHABET[(ALPHABET.indexOf(p) + shift) % 26];
                  const active = col % 5 === row;
                  return (
                    <td
                      key={col}
                      className={cn(
                        'p-1.5 text-center rounded sk-transition',
                        active ? 'bg-primary text-primary-foreground font-bold sk-pop' : 'bg-muted/40 text-muted-foreground'
                      )}
                    >
                      {result}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Legend items={[{ tone: 'primary', label: 'Highlighted intersection = ciphertext letter' }]} />
      <CodeRibbon>Reading the highlighted diagonal gives: L X F O P V E F R N H R</CodeRibbon>
    </Stage>
  );
}

function VigenereCrack() {
  const analysis = analyzeText(SAMPLE_VIGENERE_CIPHERTEXT);
  const icEntries = analysis.periodicIc.slice(0, 10);
  const maxIc = Math.max(...icEntries.map((e) => e.avgIc));
  return (
    <Stage>
      <SectionLabel>Periodic Index of Coincidence reveals the repeating key length</SectionLabel>
      <div className="space-y-1.5">
        {icEntries.map((entry) => {
          const peak = entry.period === 5;
          return (
            <div key={entry.period} className="flex items-center gap-3">
              <BadgePill tone={peak ? 'teal' : 'neutral'} className="w-14">p={entry.period}</BadgePill>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div className={cn('h-full rounded-full sk-transition', peak ? 'bg-emerald-500' : 'bg-primary/50')} style={{ width: `${(entry.avgIc / maxIc) * 100}%` }} />
              </div>
              <span className="font-mono text-[11px] w-12 text-right">{entry.avgIc.toFixed(3)}</span>
            </div>
          );
        })}
      </div>
      <CodeRibbon>
        Period 5 spikes to ≈ 0.069 (English ≈ 0.067); multiples like 10 also score high — pick the smallest peak.
      </CodeRibbon>
      <p className="text-xs text-muted-foreground">
        Once the length 5 is known, split the ciphertext into 5 Caesar columns and rank shifts by chi-squared — recovering the keyword LEMON.
      </p>
    </Stage>
  );
}

function VigenerePlayground() {
  const [plain, setPlain] = useState('ATTACKATDAWN');
  const [key, setKey] = useState('LEMON');
  const [cracked, setCracked] = useState<ReturnType<typeof crackVigenere> | null>(null);
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, '');
  const cipher = vigenereTransform(plain, cleanKey);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">Try it yourself — and crack a real ciphertext</p>
        <Button variant="secondary" size="sm" className="gap-1.5" onClick={() => setCracked(crackVigenere(SAMPLE_VIGENERE_CIPHERTEXT))}>
          <Sparkles className="h-3.5 w-3.5" /> Auto-crack the long sample
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="vig-plain">Plaintext (A–Z)</Label>
          <Input id="vig-plain" value={plain} onChange={(e) => setPlain(e.target.value)} maxLength={160} className="font-mono uppercase" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="vig-key">Keyword (A–Z only)</Label>
          <Input id="vig-key" value={key} onChange={(e) => setKey(e.target.value)} maxLength={40} className="font-mono uppercase" placeholder="LEMON" />
        </div>
      </div>
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Ciphertext</p>
        <CodeRibbon className="min-h-[44px] flex items-center text-sm">{cipher || 'Enter a keyword to encrypt.'}</CodeRibbon>
      </div>
      {cracked && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 space-y-2 sk-slide-in">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              Detected period {cracked.period} → recovered key <span className={MONO}>{cracked.key}</span>
            </p>
            <Button variant="ghost" size="icon" aria-label="Dismiss crack result" onClick={() => setCracked(null)}><RotateCcw className="h-4 w-4" /></Button>
          </div>
          <CodeRibbon className="text-xs">Decrypted preview: {cracked.plaintext}…</CodeRibbon>
        </div>
      )}
    </div>
  );
}

export function VigenereVisual() {
  const steps: AnimationStep[] = [
    { title: 'Repeat the keyword', caption: 'Write LEMON repeatedly above the plaintext. Only letters consume a key character; punctuation is left alone.', render: () => <VigenereAlign /> },
    { title: 'Add each shift modulo 26', caption: 'Each key letter selects a Caesar shift (L = 11, E = 4, M = 12 …). The same plaintext letter can encrypt to different letters.', render: () => <VigenereMath /> },
    { title: 'Walk the tabula recta', caption: 'Giovanni Battista Bellaso’s 1553 table encodes every (key row, plaintext column) pair. Follow the highlighted diagonal to get LXFOPVEFRNHR.', render: () => <VigenereTableau /> },
    { title: 'Kasiski & Index of Coincidence', caption: 'Repeating the key leaves a statistical fingerprint. Periodic IC spikes at the true key length, reducing the cipher to separate Caesar ciphers.', render: () => <VigenereCrack /> },
  ];
  return <StepPlayer steps={steps} label="Vigenère cipher step-by-step animation"><VigenerePlayground /></StepPlayer>;
}
