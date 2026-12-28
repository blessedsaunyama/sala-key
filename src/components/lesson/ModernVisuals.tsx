'use client';

import { useEffect, useState } from 'react';
import { Check, ShieldAlert, ShieldCheck, X } from 'lucide-react';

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
  SectionLabel,
  Stage,
  TONE_STYLES,
  type VisualTone,
} from '@/components/lesson/visual-parts';
import { SAMPLE_AES_CBC_CIPHERTEXT, SAMPLE_AES_GCM_CIPHERTEXT } from '@/lib/samples';
import { cn } from '@/lib/utils';

function decodeBase64Bytes(input: string): Uint8Array {
  const binary = atob(input.trim());
  return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
}

function hexOf(bytes: Uint8Array, max = 16): string {
  return Array.from(bytes.slice(0, max), (b) => b.toString(16).padStart(2, '0')).join(' ');
}

function ByteStrip({
  bytes,
  tone = 'primary',
  max = 16,
  label,
}: {
  bytes: Uint8Array;
  tone?: VisualTone;
  max?: number;
  label?: string;
}) {
  return (
    <div className="space-y-1.5">
      {label && <SectionLabel>{label}</SectionLabel>}
      <div className="flex flex-wrap gap-1">
        {Array.from(bytes.slice(0, max), (b, i) => (
          <span
            key={i}
            className={cn('rounded border px-1.5 py-1 font-mono text-[11px]', TONE_STYLES[tone])}
          >
            {b.toString(16).padStart(2, '0')}
          </span>
        ))}
        {bytes.length > max && <span className="px-1 font-mono text-xs text-muted-foreground">… +{bytes.length - max} B</span>}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* AES-256-GCM                                                                 */
/* -------------------------------------------------------------------------- */

export function AesGcmVisual() {
  const [tampered, setTampered] = useState(false);
  const bytes = decodeBase64Bytes(SAMPLE_AES_GCM_CIPHERTEXT);
  const magic = String.fromCharCode(...bytes.slice(0, 4));
  const iterations = ((bytes[4] << 24) | (bytes[5] << 16) | (bytes[6] << 8) | bytes[7]) >>> 0;
  const salt = bytes.slice(8, 24);
  const iv = bytes.slice(24, 36);
  const tag = bytes.slice(36, 52);
  const ciphertext = bytes.slice(52);

  const randomStep = () => (
    <Stage>
      <SectionLabel>Step 1 · Fresh randomness for every message</SectionLabel>
      <div className="grid gap-3 sm:grid-cols-3">
        <Box title="Passphrase" sub="correct-horse-battery-staple" tone="primary" />
        <Box title="16-byte salt" sub={hexOf(salt, 8) + ' …'} tone="teal" />
        <Box title="12-byte IV" sub={hexOf(iv)} tone="amber" />
      </div>
      <ByteStrip bytes={salt} tone="teal" label="Generated salt (16 bytes) — keeps identical passphrases from producing identical keys" />
      <ByteStrip bytes={iv} tone="amber" label="Generated IV / nonce (12 bytes) — never repeated with the same key" />
      <p className="text-xs text-muted-foreground">Both come from a cryptographically secure random generator (Node <span className="font-mono">randomBytes</span>).</p>
    </Stage>
  );

  const kdfStep = () => (
    <Stage>
      <SectionLabel>Step 2 · Stretch the passphrase into a 256-bit key</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Box title="Passphrase + Salt" sub="UTF-8 bytes" tone="primary" />
        <FlowArrow />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full border-2 border-primary/50 bg-primary/10 sk-pulse">
          <div className="absolute inset-1 rounded-full border-2 border-dashed border-primary/60 sk-orbit" />
          <div className="text-center">
            <div className="font-mono text-sm font-bold text-primary">{iterations.toLocaleString()}</div>
            <div className="text-[10px] text-muted-foreground">PBKDF2 rounds</div>
          </div>
        </div>
        <FlowArrow />
        <Box title="AES-256 key" sub="32 bytes · derived" tone="teal" active />
      </div>
      <CodeRibbon className="text-center">
        key = pbkdf2Sync(passphrase, salt, {iterations}, 32, &apos;sha256&apos;)
      </CodeRibbon>
      <p className="text-xs text-muted-foreground">
        600,000 iterations (OWASP 2023) make each password guess expensive. The count travels inside the envelope so older ciphertexts stay readable.
      </p>
    </Stage>
  );

  const ctrStep = () => (
    <Stage>
      <SectionLabel>Step 3 · CTR mode turns AES into a keystream</SectionLabel>
      <div className="overflow-x-auto pb-1">
        <div className="min-w-max flex items-center gap-2">
          <Box title="IV + counter" sub="00000001" tone="amber" />
          <FlowArrow className="w-8" />
          <Box title="AES-256(K, ·)" sub="encrypt counter" tone="primary" />
          <FlowArrow className="w-8" />
          <Box title="Keystream block" sub="16 pseudo-random bytes" tone="teal" />
          <span className="px-2 font-mono text-xl font-bold text-primary">⊕</span>
          <Box title="Plaintext block" sub="UTF-8 bytes" tone="neutral" />
          <FlowArrow className="w-8" />
          <Box title="Ciphertext block" sub="kept in envelope" tone="rose" active />
        </div>
      </div>
      <CodeRibbon>C₁ = P₁ ⊕ AES_K(IV ‖ 00000001) &nbsp;·&nbsp; C₂ = P₂ ⊕ AES_K(IV ‖ 00000002) · …</CodeRibbon>
      <p className="text-xs text-muted-foreground">Each block uses a new counter — no two blocks ever share the same keystream under one IV.</p>
    </Stage>
  );

  const tagStep = () => (
    <Stage>
      <SectionLabel>Step 4 · Compute the 128-bit authentication tag</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Box title="Ciphertext" sub="every encrypted block" tone="rose" />
        <Box title="AAD (optional)" sub="unencrypted context" tone="neutral" />
        <FlowArrow />
        <Box title="GHASH" sub="Galois field polynomial" tone="primary" active />
        <FlowArrow />
        <Box title="Auth tag" sub="16 bytes" tone="teal" active />
      </div>
      <ByteStrip bytes={tag} tone="teal" label="Actual GCM tag from the verified SalaKey sample" />
      <p className="text-xs text-muted-foreground">
        The tag binds the ciphertext (and any associated data) to the key. Decryption recomputes it and uses constant-time comparison before releasing plaintext.
      </p>
    </Stage>
  );

  const envelopeStep = () => {
    const segments: Array<{ label: string; size: number; bytes: number; tone: VisualTone }> = [
      { label: magic, size: 4, bytes: 4, tone: 'primary' },
      { label: 'iters', size: 4, bytes: 4, tone: 'amber' },
      { label: 'salt', size: 16, bytes: 16, tone: 'teal' },
      { label: 'IV', size: 12, bytes: 12, tone: 'amber' },
      { label: 'tag', size: 16, bytes: 16, tone: 'rose' },
      { label: 'ciphertext', size: ciphertext.length, bytes: ciphertext.length, tone: 'neutral' },
    ];
    const total = segments.reduce((sum, s) => sum + s.size, 0);
    return (
      <Stage>
        <SectionLabel>Step 5 · Pack everything into one self-contained SKG1 envelope</SectionLabel>
        <div className="flex h-16 w-full overflow-hidden rounded-lg border shadow-sm">
          {segments.map((seg) => (
            <div
              key={seg.label}
              className={cn('flex flex-col items-center justify-center border-r last:border-r-0 px-1 text-center sk-transition', TONE_STYLES[seg.tone])}
              style={{ width: `${Math.max(7, (seg.size / total) * 100)}%` }}
              title={`${seg.label}: ${seg.bytes} bytes`}
            >
              <span className="font-mono text-[10px] sm:text-xs font-bold truncate max-w-full">{seg.label}</span>
              <span className="text-[10px] opacity-80">{seg.bytes} B</span>
            </div>
          ))}
        </div>
        <Legend items={segments.map((s) => ({ tone: s.tone, label: `${s.label} (${s.bytes} B)` }))} />
        <CodeRibbon>SKG1 · iterations = {iterations.toLocaleString()} · salt = {hexOf(salt, 6)}… · ciphertext = {ciphertext.length} B</CodeRibbon>
        <CodeRibbon className="sk-scramble">Base64 → U0tHMQAJJ8C1RFM+JYpOTtZpOLWmbbPSrZXbrIroYq9BLagPw6uP9vWj0hyN6OUGAIS8…</CodeRibbon>
      </Stage>
    );
  };

  const tamperStep = () => (
    <Stage>
      <SectionLabel>Step 6 · Verify before decrypting (try flipping a bit)</SectionLabel>
      <div className="flex justify-center">
        <Button variant={tampered ? 'destructive' : 'secondary'} size="sm" onClick={() => setTampered((t) => !t)}>
          {tampered ? 'Restore ciphertext' : 'Flip 1 ciphertext bit'}
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-5 w-5" /> Untouched envelope
          </div>
          <p className="text-xs text-muted-foreground">Recomputed tag matches stored tag → plaintext released.</p>
          <CodeRibbon>✓ &ldquo;Meet me at the old bridge at midnight…&rdquo;</CodeRibbon>
        </div>
        <div className={cn('rounded-lg border p-4 space-y-2 sk-transition', tampered ? 'border-rose-500/60 bg-rose-500/10 sk-glow' : 'border bg-muted/30 opacity-60')}>
          <div className="flex items-center gap-2 font-semibold text-rose-700 dark:text-rose-300">
            <ShieldAlert className="h-5 w-5" /> 1 bit flipped
          </div>
          <p className="text-xs text-muted-foreground">GHASH tag mismatch → decryption fails, no plaintext leaked.</p>
          <CodeRibbon className="border-rose-500/40 text-rose-700 dark:text-rose-300">
            {tampered ? '✗ Authentication tag mismatch — rejected' : 'Click &ldquo;Flip 1 ciphertext bit&rdquo; to test'}
          </CodeRibbon>
        </div>
      </div>
    </Stage>
  );

  const steps: AnimationStep[] = [
    { title: 'Fresh randomness', caption: 'A new 16-byte salt and 12-byte IV are generated for every encryption, so encrypting the same message twice gives different ciphertext.', render: randomStep },
    { title: 'PBKDF2 key derivation', caption: '600,000 rounds of PBKDF2-HMAC-SHA256 stretch your passphrase and salt into a 256-bit AES key, slowing offline guessing.', render: kdfStep },
    { title: 'CTR encryption', caption: 'AES encrypts IV-plus-counter blocks into a keystream; XORing it with plaintext produces ciphertext without padding.', render: ctrStep },
    { title: 'GHASH authentication', caption: 'The 16-byte tag is a cryptographic checksum over ciphertext and optional context, keyed to the same AES key.', render: tagStep },
    { title: 'SKG1 envelope', caption: 'Magic header, iteration count, salt, IV, tag and ciphertext are concatenated and Base64-encoded into one copyable string.', render: envelopeStep },
    { title: 'Verify then decrypt', caption: 'A wrong passphrase or a single tampered bit fails tag verification — GCM refuses to output corrupted plaintext.', render: tamperStep },
  ];

  return <StepPlayer steps={steps} label="AES-256-GCM step-by-step animation" />;
}

/* -------------------------------------------------------------------------- */
/* AES-256-CBC                                                                 */
/* -------------------------------------------------------------------------- */

export function AesCbcVisual() {
  const bytes = decodeBase64Bytes(SAMPLE_AES_CBC_CIPHERTEXT);
  const prefix = String.fromCharCode(...bytes.slice(0, 8));
  const salt = bytes.slice(8, 16);
  const body = bytes.slice(16);

  const padStep = () => (
    <Stage>
      <SectionLabel>Pad the plaintext to 16-byte blocks</SectionLabel>
      <div className="overflow-x-auto pb-1">
        <div className="min-w-max flex items-center gap-2">
          <Box title="P₁" sub="Meet me at the o" tone="neutral" />
          <Box title="P₂" sub="ld bridge at mid" tone="neutral" />
          <Box title="P₃" sub="night. Bring the" tone="neutral" />
          <Box title="P₄ + padding" sub=" blue notebook. 01" tone="amber" active />
        </div>
      </div>
      <CodeRibbon>PKCS#7: the sample is 63 bytes, so 1 byte of 0x01 is appended → 64 bytes = 4 exact 16-byte blocks.</CodeRibbon>
      <p className="text-xs text-muted-foreground">AES is a 128-bit (16-byte) block cipher, so CBC cannot process arbitrary lengths without padding.</p>
    </Stage>
  );

  const firstStep = () => (
    <Stage>
      <SectionLabel>Encrypt the first block with the IV</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Box title="P₁" sub="plaintext block" tone="neutral" />
        <span className="font-mono text-2xl text-primary">⊕</span>
        <Box title="IV" sub="16 random bytes" tone="amber" />
        <FlowArrow />
        <Box title="AES-256(K, ·)" sub="block encryption" tone="primary" active />
        <FlowArrow />
        <Box title="C₁" sub="first ciphertext" tone="rose" active />
      </div>
      <CodeRibbon>C₁ = AES_K(P₁ ⊕ IV)</CodeRibbon>
      <p className="text-xs text-muted-foreground">A fresh random IV stops identical first plaintext blocks from producing identical first ciphertext blocks (unlike ECB).</p>
    </Stage>
  );

  const chainStep = () => (
    <Stage>
      <SectionLabel>Chain each block to the previous ciphertext</SectionLabel>
      <div className="overflow-x-auto pb-2">
        <div className="min-w-max flex items-start gap-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-2">
              <div className="space-y-1.5">
                <Box title={`P${n}`} sub="16-byte block" tone="neutral" />
                <div className="flex items-center justify-center font-mono text-lg text-primary">⊕</div>
                <BadgePill tone={n === 1 ? 'amber' : 'rose'}>{n === 1 ? 'IV' : `C${n - 1}`}</BadgePill>
              </div>
              <FlowArrow className="w-7" />
              <Box title={`AES-256`} sub="key K" tone={n === 3 ? 'primary' : 'neutral'} active={n === 3} />
              <FlowArrow className="w-7" />
              <Box title={`C${n}`} sub="ciphertext" tone="rose" />
              {n < 3 && <span className="text-primary sk-flow font-mono text-lg pl-1" aria-hidden="true">↺</span>}
            </div>
          ))}
        </div>
      </div>
      <CodeRibbon>Cᵢ = AES_K(Pᵢ ⊕ Cᵢ₋₁) &nbsp;·&nbsp; Pᵢ = AES⁻¹_K(Cᵢ) ⊕ Cᵢ₋₁</CodeRibbon>
      <p className="text-xs text-muted-foreground">Encryption is sequential because each block depends on the previous ciphertext. Decryption can run in parallel.</p>
    </Stage>
  );

  const formatStep = () => (
    <Stage>
      <SectionLabel>OpenSSL / CryptoJS &ldquo;Salted__&rdquo; wrapper</SectionLabel>
      <div className="flex h-14 w-full overflow-hidden rounded-lg border">
        <div className="flex w-[22%] items-center justify-center bg-primary/15 font-mono text-xs font-bold text-primary">{prefix} · 8 B</div>
        <div className="flex w-[16%] items-center justify-center bg-teal-500/10 font-mono text-xs text-emerald-700 dark:text-emerald-300">salt · 8 B</div>
        <div className="flex flex-1 items-center justify-center bg-muted font-mono text-xs">CBC ciphertext · {body.length} B</div>
      </div>
      <ByteStrip bytes={salt} tone="teal" label="8-byte OpenSSL salt" />
      <CodeRibbon className="sk-scramble">U2FsdGVkX18reQUGwdKDZ4lpl3Ui7Pbmxo49blPiymLrGBQ2qN6xR/K8++mtseBC…</CodeRibbon>
      <p className="text-xs text-muted-foreground">
        Key derivation uses EVP_BytesToKey with a single MD5 pass — fast to brute-force compared with PBKDF2&apos;s 600,000 rounds.
      </p>
    </Stage>
  );

  const malleabilityStep = () => (
    <Stage>
      <SectionLabel>No authentication: bit-flipping changes plaintext silently</SectionLabel>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border p-3 space-y-2">
          <BadgePill tone="rose">Flip 1 bit in C₁</BadgePill>
          <p className="text-xs text-muted-foreground">P₁ decrypts to random garbage (AES avalanche).</p>
          <CodeRibbon>✗ P₁ = &ldquo;Mee? me at the &rdquo;</CodeRibbon>
        </div>
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 space-y-2 sk-pop">
          <BadgePill tone="rose">Same byte in P₂ changes</BadgePill>
          <p className="text-xs text-muted-foreground">Because P₂ = AES⁻¹(C₂) ⊕ C₁, an attacker can predictably alter P₂ at that exact byte position.</p>
          <CodeRibbon>✗ P₂ = &ldquo;old bridge at m?&rdquo;</CodeRibbon>
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-700 dark:text-rose-300">
        <X className="h-4 w-4 shrink-0" /> No tag, no error — CBC cannot tell you the message was modified.
      </div>
    </Stage>
  );

  const steps: AnimationStep[] = [
    { title: 'Pad & split into blocks', caption: 'PKCS#7 padding fills the last block so the message is an exact multiple of 16 bytes.', render: padStep },
    { title: 'XOR with the IV', caption: 'The IV randomises the first block before AES encrypts it into C₁.', render: firstStep },
    { title: 'Chain the blocks', caption: 'Every following plaintext block is XORed with the previous ciphertext block before encryption — that is the &ldquo;chain&rdquo;.', render: chainStep },
    { title: 'OpenSSL Salted__ format', caption: 'SalaKey reads the legacy U2FsdGVkX1… format for interoperability with OpenSSL and CryptoJS.', render: formatStep },
    { title: 'Malleability demo', caption: 'Without a MAC or AEAD tag, changing one ciphertext bit corrupts plaintext predictably and goes completely undetected.', render: malleabilityStep },
  ];

  return <StepPlayer steps={steps} label="AES-256-CBC step-by-step animation" />;
}

/* -------------------------------------------------------------------------- */
/* HMAC                                                                        */
/* -------------------------------------------------------------------------- */

async function computeHmac(key: string, message: string): Promise<string | null> {
  try {
    const encoder = new TextEncoder();
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(key),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(message));
    return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return null;
  }
}

export function HmacVisual() {
  const [secret, setSecret] = useState('shared-webhook-secret');
  const [message, setMessage] = useState('event=invoice.paid&id=inv_42');
  const [tampered, setTampered] = useState(false);
  const [mac, setMac] = useState<string | null>(null);

  const sentMessage = tampered ? `${message}!` : message;

  useEffect(() => {
    let active = true;
    computeHmac(secret, sentMessage).then((digest) => {
      if (active) setMac(digest);
    });
    return () => { active = false; };
  }, [secret, sentMessage]);

  const whyStep = () => (
    <Stage>
      <SectionLabel>Why a plain hash is not enough</SectionLabel>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border p-3 space-y-2">
          <BadgePill tone="rose">Unkeyed hash</BadgePill>
          <CodeRibbon>SHA256(message)</CodeRibbon>
          <p className="text-xs text-muted-foreground">Anyone can recompute it — it proves integrity against accidents, not authorship.</p>
        </div>
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 space-y-2">
          <BadgePill tone="teal">Keyed MAC</BadgePill>
          <CodeRibbon>HMAC-SHA256(secret, message)</CodeRibbon>
          <p className="text-xs text-muted-foreground">Only someone holding the shared secret can produce a valid tag — and length extension is impossible.</p>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">Naive <span className="font-mono">SHA256(secret ‖ message)</span> is vulnerable to length-extension attacks because of SHA-2&apos;s Merkle–Damgård structure.</p>
    </Stage>
  );

  const keyStep = () => {
    const keyBytes = Array.from(new TextEncoder().encode(secret)).slice(0, 25);
    const zeros = Math.max(0, 64 - keyBytes.length);
    return (
      <Stage>
        <SectionLabel>Normalise the key to one 64-byte hash block</SectionLabel>
        <div className="flex flex-wrap gap-1">
          {keyBytes.map((b, i) => (
            <span key={`k${i}`} className={cn('rounded border px-1.5 py-1 font-mono text-[11px]', TONE_STYLES.primary)} title={String.fromCharCode(b)}>
              {b.toString(16).padStart(2, '0')}
            </span>
          ))}
          {Array.from({ length: Math.min(zeros, 16) }, (_, i) => (
            <span key={`z${i}`} className={cn('rounded border px-1.5 py-1 font-mono text-[11px]', TONE_STYLES.neutral)}>00</span>
          ))}
          {zeros > 16 && <span className="font-mono text-xs text-muted-foreground self-center">… {zeros - 16} more 00 bytes</span>}
        </div>
        <Legend items={[{ tone: 'primary', label: `Key bytes (${keyBytes.length})` }, { tone: 'neutral', label: `Zero padding (${zeros}) → 64 bytes total` }]} />
        <p className="text-xs text-muted-foreground">Keys longer than 64 bytes are hashed first; shorter ones are zero-padded.</p>
      </Stage>
    );
  };

  const innerStep = () => (
    <Stage>
      <SectionLabel>Inner pass · XOR with ipad = 0x36</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Box title="K ⊕ 0x36…" sub="64 bytes" tone="primary" />
        <span className="font-mono text-lg text-muted-foreground">‖</span>
        <Box title="message" sub="plain text" tone="neutral" />
        <FlowArrow />
        <Box title="SHA-256" sub="inner hash" tone="amber" active />
        <FlowArrow />
        <Box title="inner digest" sub="32 bytes" tone="teal" active />
      </div>
      <CodeRibbon>inner = SHA256((K ⊕ ipad) ‖ message)</CodeRibbon>
      <p className="text-xs text-muted-foreground">The key is mixed in before the message so the hash state is keyed from the very first block.</p>
    </Stage>
  );

  const outerStep = () => (
    <Stage>
      <SectionLabel>Outer pass · XOR with opad = 0x5c</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Box title="K ⊕ 0x5c…" sub="64 bytes" tone="primary" />
        <span className="font-mono text-lg text-muted-foreground">‖</span>
        <Box title="inner digest" sub="32 bytes" tone="teal" />
        <FlowArrow />
        <Box title="SHA-256" sub="outer hash" tone="amber" active />
        <FlowArrow />
        <Box title="HMAC tag" sub="32 bytes" tone="teal" active />
      </div>
      <CodeRibbon>MAC = SHA256((K ⊕ opad) ‖ SHA256((K ⊕ ipad) ‖ message))</CodeRibbon>
      <p className="text-xs text-muted-foreground">Two nested passes shield the construction from length-extension and collision weaknesses of the underlying hash.</p>
    </Stage>
  );

  const verifyStep = () => (
    <Stage>
      <SectionLabel>Verify in constant time</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Box title="Received tag" sub="from sender" tone="neutral" />
        <Box title="Recomputed tag" sub="with shared key" tone="primary" />
        <FlowArrow />
        <div className={cn('flex items-center gap-2 rounded-lg border px-4 py-3 font-semibold', tampered ? 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-300' : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300')}>
          {tampered ? <X className="h-5 w-5" /> : <Check className="h-5 w-5" />}
          {tampered ? 'REJECT' : 'ACCEPT'}
        </div>
      </div>
      <CodeRibbon>crypto.timingSafeEqual(computed, received) — equal length + identical bytes, no early exit</CodeRibbon>
      <p className="text-xs text-muted-foreground">Use the interactive verifier below to change the key or tamper with the message and watch the tag change.</p>
    </Stage>
  );

  const webhookStep = () => (
    <Stage>
      <SectionLabel>HMAC in the wild: verifying a webhook</SectionLabel>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Box title="Stripe / GitHub" sub="knows secret" tone="primary" />
        <FlowArrow />
        <Box title="HTTP POST + header" sub="X-Signature-256: sha256=…" tone="amber" />
        <FlowArrow />
        <Box title="Your server" sub="recomputes HMAC" tone="teal" />
      </div>
      <div className="grid gap-2 sm:grid-cols-3 text-xs">
        <div className="rounded-lg border bg-muted/40 p-2.5"><strong>Authenticity</strong><p className="text-muted-foreground mt-1">Came from a key holder.</p></div>
        <div className="rounded-lg border bg-muted/40 p-2.5"><strong>Integrity</strong><p className="text-muted-foreground mt-1">Body was not modified.</p></div>
        <div className="rounded-lg border bg-muted/40 p-2.5"><strong>Not secrecy</strong><p className="text-muted-foreground mt-1">Message is still plain text.</p></div>
      </div>
      <p className="text-xs text-muted-foreground">Add timestamps or nonces to prevent replay of a previously valid signed request.</p>
    </Stage>
  );

  const steps: AnimationStep[] = [
    { title: 'Why a plain hash fails', caption: 'An unkeyed hash proves nothing about who wrote it; HMAC adds a shared secret to produce an unforgeable tag.', render: whyStep },
    { title: 'Prepare the 64-byte key', caption: 'Short keys are zero-padded and long keys are hashed, giving a single block-sized key for both passes.', render: keyStep },
    { title: 'Inner pass (ipad)', caption: 'XOR the key with 0x36, append the message and hash to obtain the 32-byte inner digest.', render: innerStep },
    { title: 'Outer pass (opad)', caption: 'XOR the key with 0x5c, append the inner digest and hash again to produce the final MAC.', render: outerStep },
    { title: 'Constant-time verification', caption: 'Recompute the tag and compare every byte with timingSafeEqual so response time cannot leak a matching prefix.', render: verifyStep },
    { title: 'Webhook signatures', caption: 'GitHub, Stripe and Shopify sign requests with HMAC-SHA-256 so receivers can trust the payload origin.', render: webhookStep },
  ];

  return (
    <StepPlayer steps={steps} label="HMAC step-by-step animation">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">Live HMAC-SHA-256 verifier (computed in your browser)</p>
          <Button variant={tampered ? 'destructive' : 'outline'} size="sm" onClick={() => setTampered((t) => !t)}>
            {tampered ? 'Restore message' : 'Tamper with message'}
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="hmac-key">Shared secret</Label>
            <Input id="hmac-key" value={secret} onChange={(e) => setSecret(e.target.value)} className="font-mono" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hmac-message">Message body</Label>
            <Input id="hmac-message" value={sentMessage} readOnly={tampered} onChange={(e) => setMessage(e.target.value)} className="font-mono" />
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">HMAC-SHA-256 tag</p>
            <BadgePill tone={tampered ? 'rose' : 'teal'}>{tampered ? 'Signature invalid' : 'Signature valid'}</BadgePill>
          </div>
          <CodeRibbon className={cn(tampered && 'border-rose-500/40')}>
            {mac ? `sha256=${mac}` : 'Computing…'}
          </CodeRibbon>
          <p className="text-xs text-muted-foreground">
            {tampered
              ? 'One extra character changes ~half the tag bits — the receiver rejects the request.'
              : 'Both sides derive the same tag from the shared secret; changing either the key or message changes it completely.'}
          </p>
        </div>
      </div>
    </StepPlayer>
  );
}
