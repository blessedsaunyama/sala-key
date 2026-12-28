# SalaKey

A modern, open-source cryptography toolkit at **[salakey.saunyamabt.dev](https://salakey.saunyamabt.dev)**. “Sala” is Finnish for *secret*.

Encrypt and decrypt messages, compute hashes and HMACs, encode/decode text, and explore classical cryptanalysis — all in one responsive Next.js app with light and dark themes.

## Features

- **Authenticated encryption (recommended):** AES-256-GCM with a passphrase-derived key (PBKDF2-HMAC-SHA256, 600,000 iterations), fresh 16-byte salt, fresh 12-byte IV and a 16-byte authentication tag, packed into a self-contained Base64 `SKG1` envelope.
- **Legacy OpenSSL / CryptoJS AES-CBC:** interoperable with `U2FsdGVkX1…` ciphertexts; decryption auto-detects both `SKG1` and `Salted__` formats.
- **Classical ciphers:** fixed Vigenère (A–Z keyword, letters advance the key, punctuation preserved) and Caesar / ROT13.
- **Hashing & verification:** SHA-224/256/384/512, **FIPS 202 SHA3-256/512** (native Node.js, not Keccak), RIPEMD-160, SHA-1, MD5; hex or Base64 output; optional HMAC; constant-time digest verification and clear warnings for broken algorithms.
- **Encodings:** Base64, Base64URL and Hex with strict UTF-8 decoding.
- **Frequency Analysis workbench (`/analysis`):** client-side letter frequencies, Index of Coincidence, chi-squared, periodic IC, Kasiski examination and Caesar shift ranking, with chart and sample ciphertexts.
- **Learn page (`/learn`):** primer on hashing, authenticated encryption, HMAC, key derivation, classical ciphers and encodings, with deep links that prefill the tool.
- **SEO & PWA:** Next.js metadata routes (`sitemap.ts`, `robots.ts`, `manifest.ts`), OpenGraph card, custom SVG/PNG/ICO brand mark, canonical URLs and JSON-LD.

## Tech Stack

[Next.js 16.5.3](https://nextjs.org/) (App Router) · [React 19.3.1](https://react.dev/) · [TypeScript](https://www.typescriptlang.org/) · [Tailwind CSS](https://tailwindcss.com/) · [shadcn/ui](https://ui.shadcn.com/) (Radix primitives) · [Recharts](https://recharts.org/) · [Lucide](https://lucide.dev/) · `node:crypto` + [CryptoJS](https://github.com/brix/crypto-js) for legacy CBC only · [Zod](https://zod.dev/).

## Getting Started

Requires Node.js 20.9+ (Next.js 16).

```bash
git clone https://github.com/blessedsaunyama/sala-key.git
cd sala-key
npm ci
npm run dev
```

Open [http://localhost:9002](http://localhost:9002).

```bash
npm run typecheck   # tsc --noEmit
npm run build       # next build
```

## Deployment

Hosted on **Vercel**: pushing to `main` on `https://github.com/blessedsaunyama/sala-key.git` automatically redeploys the live site at `https://salakey.saunyamabt.dev`. There is also a Firebase App Hosting `apphosting.yaml` in the repository, but Vercel is the active host.

## Security Notes

- All crypto runs in a Next.js Server Action (`src/app/actions.ts`) with Zod input validation and size limits (250,000 characters for text, 2,000 for keys); server actions are public POST endpoints, so never trust their payloads.
- Inputs are never stored. The Frequency Analysis page runs entirely in the browser.
- `SKG1` is a custom envelope format for a single-message educational/practical tool, not a replacement for vetted production protocols (TLS, Argon2id, libsodium, TOTP/WebAuthn).

## Author

[Blessed T Saunyama](https://saunyamabt.dev) · [GitHub](https://github.com/blessedsaunyama)
