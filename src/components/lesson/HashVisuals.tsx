'use client';

import { useState } from 'react';
import { ArrowLeftRight, Lock, LockOpen, Unlock } from 'lucide-react';


import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { StepPlayer, type AnimationStep } from '@/components/lesson/StepPlayer';
import {
  BadgePill,
  Box,
  CodeRibbon,
  FlowArrow,
  Legend,
  MONO,
  SectionLabel,
  Stage,
  TONE_STYLES,
  type VisualTone,
} from '@/components/lesson/visual-parts';
import { cn } from '@/lib/utils';

const SHA256_H0 = ['6a09e667', 'bb67ae85', '3c6ef372', 'a54ff53a', '510e527f', '9b05688c', '1f83d9ab', '5be0cd19'];
const SHA256_A = 'a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e';
const SHA256_B = 'd6572abfe9c72a7d080b72c18b34dadc7588efebfe7e42372a667e5d7818e016';
const SHA3_A = 'e167f68d6563d75bb25f3aa49c29ef612d41352dc00606de7cbd630bb2665f51';

function differingBits(hexA: string, hexB: string): boolean[] {
  const result: boolean[] = [];
  for (let i = 0; i < hexA.length; i++) {
    const a = parseInt(hexA[i], 16);
    const b = parseInt(hexB[i], 16);
    const xor = a ^ b;
    for (let bit = 3; bit >= 0; bit--) result.push(((xor >> bit) & 1) === 1);
  }
  return result;
}

/* -------------------------------------------------------------------------- */
/* SHA-256                                                                     */
/* -------------------------------------------------------------------------- */

function Sha256Padding() {
  return (
    <Stage>
      <SectionLabel>Pad &ldquo;Hello World&rdquo; into one 512-bit block</SectionLabel>
      <div className="flex h-12 w-full overflow-hidden rounded-lg border shadow-sm">
        <div className="flex items-center justify-center bg-primary/15 font-mono text-xs font-bold text-primary" style={{ width: `${(88 / 512) * 100}%` }}>88 bits · data</div>
        <div className="flex items-center justify-center bg-rose-500/20 font-mono text-xs font-bold text-rose-700 dark:text-rose-300" style={{ width: `${(1 / 512) * 100}%` }} title="1 bit = 0x80">1</div>
        <div className="flex items-center justify-center bg-muted font-mono text-[10px] text-muted-foreground" style={{ width: `${(359 / 512) * 100}%` }}>359 zero bits</div>
        <div className="flex items-center justify-center bg-amber-500/15 font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300" style={{ width: `${(64 / 512) * 100}%` }}>64-bit length</div>
      </div>
      <Legend items={[
        { tone: 'primary', label: '88 bits = 11 ASCII bytes' },
        { tone: 'rose', label: 'single 1 bit (0x80)' },
        { tone: 'neutral', label: 'zeros' },
        { tone: 'amber', label: 'length = 0x0000000000000058 (88)' },
      ]} />
      <CodeRibbon>48 65 6c 6c 6f 20 57 6f 72 6c 64 80 00 … 00 00 00 00 00 00 00 58</CodeRibbon>
      <p className="text-xs text-muted-foreground">Padding is always appended even when the message already ends on a block boundary; the length field prevents ambiguous messages.</p>
    </Stage>
  );
}

function Sha256State() {
  return (
    <Stage>
      <SectionLabel>Eight 32-bit chaining words (h₀ … h₇)</SectionLabel>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SHA256_H0.map((hex, i) => (
          <div key={hex} className={cn('rounded-lg border px-3 py-2 text-center', TONE_STYLES.primary)}>
            <div className="text-[10px] uppercase tracking-wider opacity-75">h{i}</div>
            <div className={MONO + ' font-bold'}>0x{hex}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        These constants are the fractional parts of the square roots of the first eight prime numbers — chosen to be &ldquo;nothing up my sleeve&rdquo; numbers.
      </p>
    </Stage>
  );
}

function Sha256Schedule() {
  return (
    <Stage>
      <SectionLabel>Expand 16 words into a 64-word message schedule</SectionLabel>
      <div className="flex flex-wrap gap-1.5">
        {['48656c6c', '6f20576f', '726c6480', '00000000', '00000000', '…', '00000058'].map((word, i) => (
          <BadgePill key={i} tone={word === '…' ? 'neutral' : i < 3 ? 'primary' : 'teal'}>{word}</BadgePill>
        ))}
      </div>
      <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">W₁₆ … W₆₃ via σ₀ / σ₁ rotations and shifts</span>
          <span className="font-mono text-primary">64 words · 64 rounds</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-border">
          <div className="h-full w-full rounded-full bg-primary sk-flow" />
        </div>
      </div>
      <CodeRibbon>Wₜ = σ₁(Wₜ₋₂) + Wₜ₋₇ + σ₀(Wₜ₋₁₅) + Wₜ₋₁₆ &nbsp;(mod 2³²)</CodeRibbon>
    </Stage>
  );
}

function Sha256Rounds() {
  return (
    <Stage>
      <SectionLabel>64 compression rounds mix every bit</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Box title="a … h" sub="8 working variables" tone="primary" />
        <FlowArrow />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-2 border-primary/50 bg-primary/10 sk-pulse">
          <div className="absolute inset-1 rounded-full border-2 border-dashed border-primary/60 sk-orbit" />
          <div className="text-center">
            <div className="font-mono text-lg font-bold text-primary">×64</div>
            <div className="text-[10px] text-muted-foreground">rounds</div>
          </div>
        </div>
        <FlowArrow />
        <Box title="Ch · Maj · Σ₀ · Σ₁" sub="+ Kₜ + Wₜ" tone="teal" active />
      </div>
      <CodeRibbon>T₁ = h + Σ₁(e) + Ch(e,f,g) + Kₜ + Wₜ &nbsp;·&nbsp; T₂ = Σ₀(a) + Maj(a,b,c)</CodeRibbon>
      <p className="text-xs text-muted-foreground">After all rounds, working variables are added back to h₀…h₇ and concatenated into the 256-bit digest.</p>
    </Stage>
  );
}

function Sha256Avalanche() {
  const bits = differingBits(SHA256_A, SHA256_B);
  const changed = bits.filter(Boolean).length;
  return (
    <Stage>
      <SectionLabel>The avalanche effect: capitalise one letter</SectionLabel>
      <div className="grid gap-2 sm:grid-cols-2">
        <CodeRibbon className="border-primary/40"><span className="text-primary font-semibold">&ldquo;Hello World&rdquo;</span><br />{SHA256_A}</CodeRibbon>
        <CodeRibbon className="border-rose-500/40"><span className="text-rose-700 dark:text-rose-300 font-semibold">&ldquo;Hello worlD&rdquo;</span><br />{SHA256_B}</CodeRibbon>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold">Bit-by-bit difference (256 bits)</span>
          <BadgePill tone="rose">{changed} / 256 bits changed ({((changed / 256) * 100).toFixed(1)}%)</BadgePill>
        </div>
        <div className="grid gap-[2px] rounded-lg border bg-muted/30 p-2" style={{ gridTemplateColumns: 'repeat(32, minmax(0, 1fr))' }}>
          {bits.map((diff, i) => (
            <span
              key={i}
              className={cn('aspect-square rounded-[2px]', diff ? 'bg-rose-500 sk-pop' : 'bg-border/70')}
              title={`Bit ${i + 1}: ${diff ? 'flipped' : 'same'}`}
            />
          ))}
        </div>
      </div>
      <Legend items={[{ tone: 'rose', label: 'Flipped bit' }, { tone: 'neutral', label: 'Unchanged bit' }]} />
    </Stage>
  );
}

export function Sha256Visual() {
  const steps: AnimationStep[] = [
    { title: 'Pad to 512 bits', caption: 'A 1 bit, zeros and a 64-bit length field turn any message into exact 512-bit blocks.', render: () => <Sha256Padding /> },
    { title: 'Initialise chaining state', caption: 'Eight 32-bit constants seed the compression function — deterministic, with no key or randomness.', render: () => <Sha256State /> },
    { title: 'Build the message schedule', caption: 'Sixteen 32-bit words are expanded into 64 words using bit rotations and shifts.', render: () => <Sha256Schedule /> },
    { title: 'Run 64 compression rounds', caption: 'Non-linear Ch/Maj choices and rotations diffuse every input bit across all eight state words.', render: () => <Sha256Rounds /> },
    { title: 'Avalanche: one letter changes half the bits', caption: 'Capitalising a single letter flips 121 of 256 digest bits — the hallmark of a good hash.', render: () => <Sha256Avalanche /> },
  ];
  return <StepPlayer steps={steps} label="SHA-256 step-by-step animation" />;
}

/* -------------------------------------------------------------------------- */
/* SHA-3                                                                       */
/* -------------------------------------------------------------------------- */

function Sha3State() {
  return (
    <Stage>
      <SectionLabel>Keccak-f[1600] state: 25 lanes × 64 bits</SectionLabel>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        <div className="grid grid-cols-5 gap-1.5 rounded-xl border bg-muted/30 p-3" role="img" aria-label="5 by 5 Keccak state grid: 17 rate lanes and 8 capacity lanes">
          {Array.from({ length: 25 }, (_, i) => {
            const isRate = i < 17;
            return (
              <div
                key={i}
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-md border font-mono text-[10px] sk-transition',
                  isRate ? TONE_STYLES.teal : TONE_STYLES.amber,
                  i === 0 && 'sk-pulse'
                )}
                title={`Lane (${i % 5}, ${Math.floor(i / 5)}): ${isRate ? 'rate' : 'capacity'} · 64 bits`}
              >
                {isRate ? 'R' : 'C'}
              </div>
            );
          })}
        </div>
        <div className="space-y-3 text-sm">
          <Box title="Rate r = 1088 bits" sub="17 lanes · absorbs data & squeezes output" tone="teal" />
          <Box title="Capacity c = 512 bits" sub="8 lanes · never output, provides security" tone="amber" />
          <CodeRibbon>r + c = 1600 bits</CodeRibbon>
        </div>
      </div>
      <Legend items={[{ tone: 'teal', label: 'Rate (message goes here)' }, { tone: 'amber', label: 'Capacity (hidden from output)' }]} />
    </Stage>
  );
}

function Sha3Padding() {
  const msg = ['48', '65', '6c', '6c', '6f', '20', '57', '6f', '72', '6c', '64'];
  return (
    <Stage>
      <SectionLabel>Domain separation: FIPS 202 changes one byte</SectionLabel>
      <div className="flex flex-wrap gap-1">
        {msg.map((b, i) => <BadgePill key={i} tone="primary">{b}</BadgePill>)}
        <BadgePill tone="rose" className="sk-glow">06</BadgePill>
        {Array.from({ length: 5 }, (_, i) => <BadgePill key={`z${i}`} tone="neutral">00</BadgePill>)}
        <BadgePill tone="rose">80</BadgePill>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 text-xs">
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3">
          <p className="font-semibold text-emerald-700 dark:text-emerald-300">FIPS 202 SHA3 · 0x06 … 0x80</p>
          <p className="text-muted-foreground mt-1">Used by Node.js <span className="font-mono">sha3-256</span> and SalaKey.</p>
        </div>
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
          <p className="font-semibold text-amber-700 dark:text-amber-300">Original Keccak · 0x01 … 0x80</p>
          <p className="text-muted-foreground mt-1">Used by Ethereum and CryptoJS <span className="font-mono">SHA3</span> — different digest!</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">The padding byte is called domain separation: it makes SHA3, SHAKE and original Keccak produce unrelated outputs on the same input.</p>
    </Stage>
  );
}

function Sha3Absorb() {
  return (
    <Stage>
      <SectionLabel>Absorb: XOR message into the rate, then permute</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Box title="Message block" sub="1088 bits = 17 lanes" tone="primary" />
        <span className="font-mono text-xl text-primary">⊕</span>
        <Box title="Rate portion" sub="17 lanes of state" tone="teal" />
        <FlowArrow />
        <Box title="Keccak-f[1600]" sub="24-round permutation" tone="amber" active />
      </div>
      <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        <Lock className="h-4 w-4 shrink-0 text-amber-600" />
        Capacity (8 lanes / 512 bits) is never touched during absorb — that hidden state is what gives SHA3 its security margin.
      </div>
      <p className="text-xs text-muted-foreground">Unlike SHA-2, there is no length-extension weakness: the output never exposes the capacity.</p>
    </Stage>
  );
}

function Sha3Rounds() {
  const steps = [
    { name: 'θ', desc: 'Theta · column parity diffusion' },
    { name: 'ρ', desc: 'Rho · rotate each lane' },
    { name: 'π', desc: 'Pi · permute lane positions' },
    { name: 'χ', desc: 'Chi · non-linear bitwise mixing' },
    { name: 'ι', desc: 'Iota · round constant breaks symmetry' },
  ];
  return (
    <Stage>
      <SectionLabel>24 rounds of five simple step mappings</SectionLabel>
      <div className="flex flex-wrap justify-center gap-2">
        {steps.map((s, i) => (
          <div key={s.name} className={cn('w-32 rounded-lg border p-3 text-center sk-pop', TONE_STYLES[i === 3 ? 'primary' : 'teal'])} style={{ animationDelay: `${i * 90}ms` }}>
            <div className="font-mono text-2xl font-bold">{s.name}</div>
            <div className="text-[10px] leading-tight mt-1 opacity-85">{s.desc}</div>
          </div>
        ))}
      </div>
      <div className="rounded-lg border bg-muted/40 p-3 text-center">
        <span className="font-mono text-sm font-bold text-primary">× 24 rounds</span>
        <span className="text-xs text-muted-foreground"> → 1600-bit state thoroughly mixed</span>
      </div>
    </Stage>
  );
}

function Sha3Squeeze() {
  return (
    <Stage>
      <SectionLabel>Squeeze the rate and truncate to 256 bits</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Box title="Rate · 1088 bits" sub="read from state" tone="teal" />
        <FlowArrow />
        <Box title="Truncate" sub="first 256 bits" tone="primary" />
        <FlowArrow />
        <Box title="64 hex chars" sub="SHA3-256 digest" tone="amber" active />
      </div>
      <CodeRibbon className="border-primary/40">SHA3-256(&ldquo;Hello World&rdquo;) = {SHA3_A}</CodeRibbon>
      <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
        <LockOpen className="h-4 w-4 shrink-0 mt-0.5" />
        SalaKey uses native Node <span className="font-mono">sha3-256</span> / <span className="font-mono">sha3-512</span> (FIPS 202), so its output matches official test vectors rather than CryptoJS&apos;s Keccak.
      </div>
    </Stage>
  );
}

export function Sha3Visual() {
  const steps: AnimationStep[] = [
    { title: 'A 1600-bit sponge state', caption: 'Keccak arranges 25 lanes of 64 bits; 17 lanes form the rate and 8 are hidden capacity.', render: () => <Sha3State /> },
    { title: 'Domain-separation padding', caption: 'FIPS 202 appends 0x06 … 0x80, distinguishing SHA3 from original Keccak (0x01) used by Ethereum.', render: () => <Sha3Padding /> },
    { title: 'Absorb message blocks', caption: 'Each 1088-bit block is XORed into the rate while capacity bits remain untouched.', render: () => <Sha3Absorb /> },
    { title: '24 Keccak-f rounds', caption: 'θ, ρ, π, χ and ι diffuse bits through the entire 5×5 state without a single table lookup.', render: () => <Sha3Rounds /> },
    { title: 'Squeeze the digest', caption: 'Read 256 bits from the rate for SHA3-256 — verified against the official FIPS 202 test vector.', render: () => <Sha3Squeeze /> },
  ];
  return <StepPlayer steps={steps} label="SHA-3 step-by-step animation" />;
}

/* -------------------------------------------------------------------------- */
/* Base64                                                                      */
/* -------------------------------------------------------------------------- */

function utf8ToBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function base64ToBytes(input: string): Uint8Array {
  const binary = atob(input.replace(/\s+/g, ''));
  return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
}

const B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function Base64Bytes() {
  return (
    <Stage>
      <SectionLabel>1 · Text becomes UTF-8 bytes</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Box title="&ldquo;Man&rdquo;" sub="3 characters" tone="primary" />
        <FlowArrow />
        <BadgePill tone="teal">0x4D</BadgePill>
        <BadgePill tone="amber">0x61</BadgePill>
        <BadgePill tone="rose">0x6E</BadgePill>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {['01001101', '01100001', '01101110'].map((bits, i) => (
          <div key={i} className={cn('rounded-lg border px-3 py-2 font-mono text-sm font-bold', TONE_STYLES[(['primary', 'teal', 'amber'] as VisualTone[])[i]])}>
            {bits}
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground text-center">3 bytes × 8 bits = 24 bits — divisible by both 8 and 6.</p>
    </Stage>
  );
}

function Base64Split() {
  const groups = [
    { bits: '010011', dec: 19, tone: 'primary' as VisualTone },
    { bits: '010110', dec: 22, tone: 'teal' as VisualTone },
    { bits: '000101', dec: 5, tone: 'amber' as VisualTone },
    { bits: '101110', dec: 46, tone: 'rose' as VisualTone },
  ];
  return (
    <Stage>
      <SectionLabel>2 · Regroup 24 bits into four 6-bit numbers</SectionLabel>
      <div className="flex flex-wrap justify-center gap-2">
        {groups.map((g) => (
          <div key={g.bits} className={cn('rounded-lg border px-3 py-2.5 text-center', TONE_STYLES[g.tone])}>
            <div className="font-mono text-sm font-bold">{g.bits}</div>
            <div className="text-xs mt-1">= {g.dec}</div>
          </div>
        ))}
      </div>
      <CodeRibbon className="text-center">01001101 01100001 01101110 → 010011 | 010110 | 000101 | 101110</CodeRibbon>
      <p className="text-xs text-muted-foreground text-center">Six bits hold values 0–63 — exactly the size of the Base64 alphabet.</p>
    </Stage>
  );
}

function Base64Alphabet() {
  const picks = [
    { dec: 19, char: 'T', tone: 'primary' as VisualTone },
    { dec: 22, char: 'W', tone: 'teal' as VisualTone },
    { dec: 5, char: 'F', tone: 'amber' as VisualTone },
    { dec: 46, char: 'u', tone: 'rose' as VisualTone },
  ];
  return (
    <Stage>
      <SectionLabel>3 · Look up each index in the standard alphabet</SectionLabel>
      <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
        <div className="flex flex-wrap items-center gap-1.5"><BadgePill tone="primary">0–25</BadgePill><span className={MONO}>A B C D E F G H I J K L M N O P Q R S T U V W X Y Z</span></div>
        <div className="flex flex-wrap items-center gap-1.5"><BadgePill tone="teal">26–51</BadgePill><span className={MONO}>a b c d e f g h i j k l m n o p q r s t u v w x y z</span></div>
        <div className="flex flex-wrap items-center gap-1.5"><BadgePill tone="amber">52–61</BadgePill><span className={MONO}>0 1 2 3 4 5 6 7 8 9</span><BadgePill tone="rose">62 = +</BadgePill><BadgePill tone="rose">63 = /</BadgePill></div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {picks.map((p) => (
          <div key={p.dec} className={cn('flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-sm font-bold', TONE_STYLES[p.tone])}>
            <span className="opacity-75">{p.dec}</span><span>→</span><span className="text-base">{p.char}</span>
          </div>
        ))}
      </div>
      <CodeRibbon className="text-center text-base font-bold text-primary">&ldquo;Man&rdquo; → TWFu</CodeRibbon>
    </Stage>
  );
}

function Base64Padding() {
  return (
    <Stage>
      <SectionLabel>4 · Pad incomplete triplets with =</SectionLabel>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border p-3 space-y-2">
          <BadgePill tone="primary">&ldquo;Ma&rdquo; · 2 bytes = 16 bits</BadgePill>
          <CodeRibbon>010011 | 010110 | 0001(00) → 19=T, 22=W, 16=Q</CodeRibbon>
          <CodeRibbon className="text-center text-base font-bold">TWE=</CodeRibbon>
          <p className="text-xs text-muted-foreground">One <span className="font-mono">=</span> means 1 byte of padding was added.</p>
        </div>
        <div className="rounded-lg border p-3 space-y-2">
          <BadgePill tone="teal">&ldquo;M&rdquo; · 1 byte = 8 bits</BadgePill>
          <CodeRibbon>010011 | 01(0000) → 19=T, 16=Q</CodeRibbon>
          <CodeRibbon className="text-center text-base font-bold">TQ==</CodeRibbon>
          <p className="text-xs text-muted-foreground">Two <span className="font-mono">=</span> means 2 bytes of padding were added.</p>
        </div>
      </div>
    </Stage>
  );
}

function Base64NotEncryption() {
  return (
    <Stage>
      <SectionLabel>5 · Reversible by anyone — no key involved</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Box title="Plain text" sub="Man" tone="neutral" />
        <div className="flex items-center gap-1 text-primary">
          <ArrowLeftRight className="h-7 w-7 sk-pulse" />
        </div>
        <Box title="Base64" sub="TWFu" tone="amber" active />
        <BadgePill tone="rose"><Unlock className="h-3.5 w-3.5 mr-1" /> No key</BadgePill>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 text-xs">
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
          <p className="font-semibold text-amber-700 dark:text-amber-300">Transport representation</p>
          <p className="text-muted-foreground mt-1">Safe for JSON, email, URLs and data URIs. Adds ~33% size.</p>
        </div>
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3">
          <p className="font-semibold text-rose-700 dark:text-rose-300">Not a security control</p>
          <p className="text-muted-foreground mt-1">Base64 passwords or HTTP Basic Auth headers decode instantly.</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Base64URL (RFC 4648 §5) swaps + and / for − and _ and often omits = for JWTs and URLs.</p>
    </Stage>
  );
}

function Base64Playground() {
  const [text, setText] = useState('Man');
  const [direction, setDirection] = useState<'encode' | 'decode'>('encode');

  const encoded = bytesToBase64(utf8ToBytes(text));
  let decoded = '';
  if (direction === 'decode') {
    try {
      decoded = new TextDecoder('utf-8', { fatal: true }).decode(base64ToBytes(text));
    } catch {
      decoded = text ? 'Invalid Base64 or UTF-8' : '';
    }
  }

  const output = direction === 'encode' ? encoded : decoded;
  const previewBytes = utf8ToBytes(direction === 'encode' ? text : output).slice(0, 3);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold">Try it yourself</p>
        <div className="flex gap-1.5">
          <Button variant={direction === 'encode' ? 'default' : 'outline'} size="sm" onClick={() => { setDirection('encode'); setText('Man'); }}>Encode</Button>
          <Button variant={direction === 'decode' ? 'default' : 'outline'} size="sm" onClick={() => { setDirection('decode'); setText('TWFu'); }}>Decode</Button>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="b64-input">{direction === 'encode' ? 'Text (UTF-8)' : 'Base64 string'}</Label>
        <Input id="b64-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={120} className="font-mono" />
      </div>
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{direction === 'encode' ? 'Base64 output' : 'Decoded text'}</p>
        <CodeRibbon className="min-h-[44px] flex items-center text-sm">{output || '—'}</CodeRibbon>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>First bytes:</span>
        {Array.from(previewBytes, (b, i) => (
          <BadgePill key={i} tone={(['primary', 'teal', 'amber'] as VisualTone[])[i] ?? 'neutral'}>{b.toString(16).padStart(2, '0').toUpperCase()} = {b.toString(2).padStart(8, '0')}</BadgePill>
        ))}
      </div>
    </div>
  );
}

export function Base64Visual() {
  const steps: AnimationStep[] = [
    { title: 'Text → bytes → 24 bits', caption: 'UTF-8 text becomes bytes; grouping three bytes gives exactly 24 bits.', render: () => <Base64Bytes /> },
    { title: 'Split into four 6-bit groups', caption: '24 bits divide cleanly into four 6-bit values between 0 and 63.', render: () => <Base64Split /> },
    { title: 'Map to the Base64 alphabet', caption: 'A–Z, a–z, 0–9, + and / turn indices 19, 22, 5 and 46 into TWFu.', render: () => <Base64Alphabet /> },
    { title: 'Pad short inputs', caption: 'One or two leftover bytes are zero-padded and marked with = or ==.', render: () => <Base64Padding /> },
    { title: 'Encoding is not encryption', caption: 'Anyone can reverse Base64 without a key — use it only for safe transport of bytes.', render: () => <Base64NotEncryption /> },
  ];
  return <StepPlayer steps={steps} label="Base64 step-by-step animation"><Base64Playground /></StepPlayer>;
}
