import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Learn Cryptography: Hashing, AES, HMAC & Classical Ciphers',
  description:
    'Clear explanations of cryptographic hashing, AES-GCM authenticated encryption, HMAC, key derivation, Base64 vs encryption, Caesar and Vigenère ciphers, with interactive examples.',
  alternates: { canonical: `${SITE_URL}/learn` },
  openGraph: {
    title: 'Learn Cryptography | SalaKey',
    description:
      'Understand hashing, authenticated encryption, HMAC, key derivation and classical ciphers, then try each concept in the interactive crypto tool.',
    url: `${SITE_URL}/learn`,
  },
};

const demoVigenere =
  '/?tab=cipher&algo=vigenere&direction=encrypt&key=LEMON&text=' +
  encodeURIComponent('ATTACKATDAWN');
const demoCaesar =
  '/?tab=cipher&algo=caesar&direction=decrypt&shift=3&text=' +
  encodeURIComponent('KHOOR ZRUOG');
const demoHash = '/?tab=hash&algo=sha256';
const demoAes = '/?tab=cipher&algo=aes-gcm&direction=encrypt';
const demoEncode = '/?tab=encode&algo=base64&direction=encode';

function TryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Button asChild variant="outline" size="sm" className="mt-1 gap-1.5">
      <Link href={href}>
        {children} <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </Button>
  );
}

export default function LearnPage() {
  return (
    <main id="main-content" className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <Badge variant="outline" className="gap-1.5 border-primary/20 bg-primary/5 text-primary">
            <BookOpen className="h-3.5 w-3.5" /> Cryptography Primer
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-headline">
            Learn Modern Cryptography
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Understand what hashes, ciphers, MACs and encodings actually guarantee — and where each
            one breaks down. Then try every concept in the interactive tool.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2 text-xs">
            <Button asChild variant="link" size="sm" className="h-auto text-xs"><a href="#hashing">Hashing</a></Button>
            <Button asChild variant="link" size="sm" className="h-auto text-xs"><a href="#encryption">Encryption</a></Button>
            <Button asChild variant="link" size="sm" className="h-auto text-xs"><a href="#classical">Classical ciphers</a></Button>
            <Button asChild variant="link" size="sm" className="h-auto text-xs"><a href="#comparison">Comparison</a></Button>
          </div>
        </div>

        <Card id="hashing">
          <CardHeader>
            <CardTitle>Core Concepts</CardTitle>
            <CardDescription>Expand a topic to read the details and launch a live example.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full" defaultValue="hashing">
              <AccordionItem value="hashing">
                <AccordionTrigger>Cryptographic Hashing</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">One-Way Function</Badge>
                    <Badge variant="secondary">Fixed-Size Output</Badge>
                    <Badge variant="secondary">Collision Resistant*</Badge>
                    <Badge variant="secondary">Deterministic</Badge>
                  </div>
                  <p>
                    A cryptographic hash function maps an input of any length to a fixed-size digest.
                    The same input always produces the same digest, but changing a single bit changes
                    roughly half the output bits — the <strong className="text-foreground">avalanche effect</strong>.
                    Hash functions are one-way: given a digest, you cannot feasibly recover the original message.
                  </p>
                  <p>
                    *Collision resistance means finding two distinct inputs with the same digest is
                    infeasible. That property has <strong className="text-foreground">failed</strong> for
                    MD5 and SHA-1; never use them for digital signatures, certificates, or integrity
                    against an adversary. SHA-256, SHA-512 and SHA3-256 remain strong choices.
                  </p>
                  <div className="p-4 bg-muted/50 rounded-md font-code text-sm space-y-4">
                    <div>
                      <p className="font-bold text-foreground">SHA-256("Hello World")</p>
                      <p className="mt-1 break-all">a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e</p>
                    </div>
                    <div>
                      <p className="font-bold text-foreground">SHA3-256("Hello World")</p>
                      <p className="mt-1 break-all">e167f68d6563d75bb25f3aa49c29ef612d41352dc00606de7cbd630bb2665f51</p>
                    </div>
                    <div>
                      <p className="font-bold text-foreground">MD5("Hello World") — broken, demonstration only</p>
                      <p className="mt-1 break-all">b10a8db164e0754105b7a99be72e3fe5</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    <strong className="text-foreground">SHA-2 vs SHA-3:</strong> SHA-2 uses the Merkle–Damgård
                    construction; SHA-3 (FIPS 202) uses a sponge construction based on Keccak with NIST
                    domain-separation padding. Some libraries (including CryptoJS's <code>SHA3</code>)
                    implement original Keccak-256 with different padding and produce a different digest —
                    SalaKey uses Node.js native <code>sha3-256</code> so output matches official FIPS 202
                    test vectors.
                  </p>
                  <TryLink href={demoHash}>Try SHA-256 & digest verification</TryLink>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="symmetric-encryption">
                <AccordionTrigger>Symmetric Encryption & Authenticated AES</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Shared Secret Key</Badge>
                    <Badge variant="secondary">Block Cipher</Badge>
                    <Badge variant="secondary">AES-256-GCM</Badge>
                  </div>
                  <p>
                    Symmetric encryption uses one secret key for both encryption and decryption. The
                    <strong className="text-foreground"> Advanced Encryption Standard (AES)</strong> operates on
                    128-bit blocks with 128-, 192- or 256-bit keys. AES-CBC alone provides confidentiality
                    but not integrity: an attacker who modifies ciphertext can often corrupt plaintext
                    undetected (padding-oracle style attacks).
                  </p>
                  <p>
                    <strong className="text-foreground">AES-GCM</strong> is an authenticated encryption mode.
                    Alongside the ciphertext it produces a 128-bit authentication tag; decryption verifies
                    that tag before releasing plaintext, so any tampering or wrong passphrase is detected.
                    A unique 96-bit IV/nonce must never be reused with the same key.
                  </p>
                  <p>
                    Passphrases are not raw keys. SalaKey derives a 256-bit key from your passphrase using{' '}
                    <strong className="text-foreground">PBKDF2-HMAC-SHA256</strong> (600,000 iterations) with a
                    fresh random 16-byte salt and a fresh random 12-byte IV. The salt, IV, iteration count
                    and authentication tag are packed into a self-contained Base64{' '}
                    <code className="font-code text-foreground">SKG1</code> envelope, so you only need to copy
                    one string — and future KDF upgrades will not break old ciphertexts because the iteration
                    count travels with it.
                  </p>
                  <div className="p-4 bg-muted/50 rounded-md font-code text-sm">
                    <p className="font-bold text-foreground">SKG1 envelope layout</p>
                    <p className="mt-1 break-all">"SKG1" (4 B) | iterations (4 B, big-endian) | salt (16 B) | IV (12 B) | auth tag (16 B) | ciphertext</p>
                  </div>
                  <p>
                    The main challenge remains <strong className="text-foreground">key distribution</strong>:
                    both parties must already share the secret over a trusted channel.
                  </p>
                  <TryLink href={demoAes}>Try AES-256-GCM</TryLink>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="hmac">
                <AccordionTrigger>HMAC & Message Authentication</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <p>
                    A plain hash proves nothing about <em>who</em> wrote a message — anyone can recompute
                    SHA-256 of modified text. An <strong className="text-foreground">HMAC</strong>{' '}
                    (Hash-based Message Authentication Code) mixes a secret key into the hash so only
                    someone holding that key can produce a valid tag. HMAC-SHA-256 is the standard choice
                    for webhook signatures and API authentication.
                  </p>
                  <p>
                    HMAC-MD5 and HMAC-SHA-1 are substantially more resilient than raw MD5/SHA-1 because
                    they do not rely on collision resistance in the same way, but HMAC-SHA-256 is still
                    recommended for new systems. SalaKey can compute HMAC for every hash algorithm it
                    supports and verify a digest using a constant-time comparison.
                  </p>
                  <TryLink href="/?tab=hash&algo=sha256">Try HMAC-SHA-256</TryLink>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="classical">
                <AccordionTrigger>Classical Ciphers (Caesar & Vigenère)</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <p>
                    <strong className="text-foreground">Caesar</strong> shifts every letter by a fixed number
                    (ROT13 is shift 13). It preserves letter-frequency peaks, making it trivial to break by
                    trying all 25 shifts and comparing against English frequencies.
                  </p>
                  <div className="p-4 bg-muted/50 rounded-md font-code text-sm">
                    <p className="font-bold text-foreground">Example (Caesar, shift 3)</p>
                    <p>Plaintext: "HELLO WORLD"</p>
                    <p>Ciphertext: "KHOOR ZRUOG"</p>
                  </div>
                  <p>
                    <strong className="text-foreground">Vigenère</strong> uses a keyword to pick a different
                    Caesar shift for each letter, creating multiple substitution alphabets — hence
                    <em> polyalphabetic</em>. For centuries it was called{' '}
                    <em>le chiffrage indéchiffrable</em>, until Charles Babbage and Friedrich Kasiski
                    exploited the repeating key: repeated plaintext segments produce repeated ciphertext
                    segments whose spacings reveal the keyword length (Kasiski examination), and splitting
                    the ciphertext into that many columns produces English-like frequency patterns (Index
                    of Coincidence).
                  </p>
                  <div className="p-4 bg-muted/50 rounded-md font-code text-sm">
                    <p className="font-bold text-foreground">Example (Vigenère, key LEMON)</p>
                    <p>Plaintext: "ATTACKATDAWN"</p>
                    <p>Ciphertext: "LXFOPVEFRNHR"</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Spaces and punctuation are preserved without advancing the keyword.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <TryLink href={demoVigenere}>Try Vigenère</TryLink>
                    <TryLink href={demoCaesar}>Try Caesar / ROT13</TryLink>
                    <TryLink href="/analysis">Open Frequency Analysis</TryLink>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="encoding">
                <AccordionTrigger>Encoding Is Not Encryption (Base64 / Hex)</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <p>
                    <strong className="text-foreground">Base64</strong> and <strong className="text-foreground">Hex</strong>{' '}
                    represent bytes in a text-safe format. They require <em>no key</em> and provide zero
                    confidentiality — anyone can decode them instantly. Encoding is useful for carrying
                    binary data (or ciphertext) through JSON, URLs, email and config files, but it must
                    never be used to "hide" a secret.
                  </p>
                  <p>
                    Base64URL replaces <code>+</code> and <code>/</code> with <code>-</code> and{' '}
                    <code>_</code> and omits <code>=</code> padding for safe use in URLs and JWTs. SalaKey
                    handles UTF-8 text (including emoji) correctly in all three encodings.
                  </p>
                  <TryLink href={demoEncode}>Try Base64 / Hex</TryLink>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        <Card id="comparison">
          <CardHeader>
            <CardTitle>Algorithm Comparison</CardTitle>
            <CardDescription>Quick reference for what to reach for — and what to retire.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Algorithm</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Use for</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    ['AES-256-GCM', 'Authenticated cipher', '256-bit key · 128-bit tag', 'recommended', 'New secrets & messages'],
                    ['AES-256-CBC (OpenSSL)', 'Block cipher', '256-bit key · 16-byte IV', 'legacy', 'Interoperability with legacy tools'],
                    ['SHA-256 / SHA-512', 'Hash', '256 / 512-bit digest', 'recommended', 'Integrity, signatures, fingerprints'],
                    ['SHA3-256 / SHA3-512', 'Hash (FIPS 202)', '256 / 512-bit digest', 'recommended', 'SHA-2-independent hashing'],
                    ['HMAC-SHA-256', 'Message authentication', '256-bit tag', 'recommended', 'Webhooks, API signatures'],
                    ['PBKDF2-HMAC-SHA256', 'Key derivation', '600,000 iterations', 'recommended', 'Deriving keys from passphrases'],
                    ['RIPEMD-160', 'Hash', '160-bit digest', 'legacy', 'Legacy protocol compatibility'],
                    ['SHA-1', 'Hash', '160-bit digest', 'broken', 'Legacy checksums only'],
                    ['MD5', 'Hash', '128-bit digest', 'broken', 'Non-adversarial checksums only'],
                    ['Caesar / Vigenère', 'Classical cipher', 'Shift / keyword', 'historical', 'Learning & cryptanalysis'],
                    ['Base64 / Hex', 'Encoding', 'Not a key or digest', 'historical', 'Text-safe byte representation'],
                  ].map(([name, category, size, status, use]) => (
                    <TableRow key={name}>
                      <TableCell className="font-code font-medium">{name}</TableCell>
                      <TableCell>{category}</TableCell>
                      <TableCell className="text-muted-foreground">{size}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            status === 'recommended'
                              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : status === 'broken'
                                ? 'border-destructive/30 bg-destructive/10 text-destructive'
                                : 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                          }
                        >
                          {status === 'recommended' ? 'Recommended' : status === 'broken' ? 'Broken' : 'Legacy / learning'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{use}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              SalaKey is an educational and practical single-message tool. For production authentication
              or password storage, use vetted libraries and protocols (TLS, Argon2id, libsodium,
              TOTP/WebAuthn) rather than assembling your own scheme.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
