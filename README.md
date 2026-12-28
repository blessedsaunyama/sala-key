# SalaKey

**Modern & Classic Cryptography Tool** — [salakey.saunyamabt.dev](https://salakey.saunyamabt.dev)

> “Sala” is Finnish for *secret*.

SalaKey is an open-source, browser-based cryptography workbench **and interactive learning platform**. Encrypt and decrypt messages, compute hashes and HMACs, encode/decode text, practice classical cryptanalysis, and work through eight animated step-by-step lessons — all in one responsive app with light and dark themes. Modern algorithms run server-side with Node.js `node:crypto`; the frequency-analysis workbench, lesson visualizers and quizzes run in the browser.

**At a glance**

| | |
| --- | --- |
| Live site | https://salakey.saunyamabt.dev |
| Source | https://github.com/blessedsaunyama/sala-key |
| Host | Vercel (push to `main` → automatic redeploy) |
| Stack | Next.js 16.5.3 (App Router) · React 19.3.1 · TypeScript · Tailwind CSS 3 · shadcn/ui |
| Author | [Blessed T Saunyama](https://saunyamabt.dev) |

---

## Contents

- [Pages](#pages)
- [Features](#features)
- [Supported algorithms](#supported-algorithms)
- [The `SKG1` envelope format](#the-skg1-envelope-format)
- [Cryptanalysis workbench](#cryptanalysis-workbench)
- [Learning platform](#learning-platform)
- [Security model](#security-model)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Regenerating icons](#regenerating-icons)
- [Agent guides](#agent-guides)
- [Author](#author)

---

## Pages

| Route | What it does |
| --- | --- |
| `/` | Main workbench: **Cipher**, **Hash**, and **Encode** tabs, with algorithm descriptions, security badges, verified samples, and copy/download/swap actions. |
| `/analysis` | Client-side cryptanalysis: frequency chart, Index of Coincidence, chi-squared, periodic IC, Kasiski examination, and Caesar shift ranking. |
| `/learn` | Learning hub: guided paths, progress tracking, lesson catalogue, and a quick-reference primer & comparison table. |
| `/learn/[algorithm]` | Eight dedicated animated lessons (`aes-gcm`, `aes-cbc`, `vigenere`, `caesar`, `sha256`, `sha3`, `hmac`, `base64`) with step-by-step visuals, history, worked examples, flaws, modern usage, interactive playgrounds and quizzes. |

Deep links work too, e.g. `/?tab=cipher&algo=aes-gcm&text=...` and `/analysis?text=...`.

---

## Features

- **Authenticated encryption (recommended):** AES-256-GCM with a passphrase-derived key (PBKDF2-HMAC-SHA256, 600,000 iterations), fresh random salt and IV, and a 16-byte authentication tag, packed into a self-contained Base64 `SKG1` envelope.
- **Legacy OpenSSL / CryptoJS compatibility:** decrypts `U2FsdGVkX1…` / `Salted__` AES-CBC ciphertexts and auto-detects both formats on decrypt.
- **Classical ciphers:** fixed Vigenère (A–Z keyword only; only letters are shifted and only letters advance the key) and Caesar / ROT13.
- **Hashing & verification:** SHA-2, **FIPS 202 SHA-3** (via Node, not Keccak), RIPEMD-160, SHA-1 and MD5; hex or Base64 output; optional HMAC; constant-time digest verification with hex/Base64 input.
- **Encodings:** Base64, Base64URL and Hex with strict UTF-8 decoding.
- **Helpful UX:** security status badges, per-algorithm guidance and warnings, show/hide and random key generation, Caesar slider with presets, sample payloads, live character and UTF-8 byte counts, `Ctrl`/`⌘` + `Enter` submit, copy/download/swap results, skip link, keyboard-accessible controls, and 404/error/loading states.
- **Learning platform:** animated SVG/CSS step players for all eight methods, interactive Caesar/Vigenère/Base64/HMAC playgrounds, data-driven Kasiski/IC and avalanche visuals, quizzes with local progress (`localStorage`), and suggested learning paths.
- **SEO & PWA:** Next.js metadata routes (`sitemap.ts`, `robots.ts`, `manifest.ts`), OpenGraph card, JSON-LD `WebApplication`, `Course` and `LearningResource` schemas, canonical URLs, and a custom SVG/PNG/ICO brand mark.

---

## Supported algorithms

### Ciphers

| Algorithm | Status | Notes |
| --- | --- | --- |
| AES-256-GCM (`SKG1`) | ✅ Recommended | Authenticated encryption; tamper/wrong-password detection; PBKDF2-HMAC-SHA256, 600,000 iterations. |
| AES-256-CBC (OpenSSL / CryptoJS) | ⚠️ Legacy | Interoperable with `U2FsdGVkX1…`; no authentication tag, legacy MD5-based derivation. |
| Vigenère | 📜 Historical | A–Z keyword; preserves punctuation and case. Educational only. |
| Caesar / ROT13 | 📜 Historical | Shift 1–25; preserves case and punctuation. Educational only. |

### Hashes (plain or HMAC, hex or Base64 output)

| Hash | Status | Notes |
| --- | --- | --- |
| SHA-224, SHA-256, SHA-384, SHA-512 | ✅ Recommended | SHA-2 family; general-purpose integrity and signatures. |
| SHA3-256, SHA3-512 | ✅ Recommended | FIPS 202 SHA-3 from `node:crypto` (CryptoJS's `SHA3` is original Keccak, not FIPS 202). |
| RIPEMD-160 | ⚠️ Legacy | Alternative design, mostly legacy protocols. |
| SHA-1 | ❌ Broken | Practical collision attacks (SHAttered). Legacy compatibility only. |
| MD5 | ❌ Broken | Trivially collidable; non-adversarial checksums only. |

Verification vector: `SHA3-256("Hello World") = e167f68d6563d75bb25f3aa49c29ef612d41352dc00606de7cbd630bb2665f51`.

### Encodings

| Encoding | Notes |
| --- | --- |
| Base64 | RFC 4648 standard; encoding is **not** encryption. |
| Base64URL | URL/filename-safe (`-`, `_`, unpadded). |
| Hex | Lowercase UTF-8 byte pairs; whitespace ignored on decode. |

---

## The `SKG1` envelope format

`SKG1` ciphertext is Base64 of a self-contained binary envelope:

```
"SKG1" (4 bytes) │ PBKDF2 iterations (4 bytes, unsigned big-endian)
                 │ salt (16 bytes) │ IV (12 bytes) │ GCM auth tag (16 bytes)
                 │ ciphertext (UTF-8 plaintext encrypted with AES-256-GCM)
```

- **Key derivation:** `pbkdf2Sync(passphraseUtf8, salt, iterations, 32, 'sha256')`, default `600_000` iterations (OWASP 2023); decryption accepts `10_000 … 5_000_000` so older envelopes stay readable if the default changes.
- **Integrity:** `createDecipheriv('aes-256-gcm', …).setAuthTag(tag).final()` rejects wrong passphrases and tampered ciphertexts.
- **Decryption:** accepts `SKG1` or legacy `Salted__` (OpenSSL) prefixes, tolerates whitespace in Base64, and requires strict UTF-8 output.

---

## Cryptanalysis workbench

The `/analysis` page never sends text to the server. It computes:

- Letter frequency counts and percentages, with a chart comparing against English frequencies (percentage vs raw count toggle) and an expandable frequency table.
- **Index of Coincidence** (IC) and **chi-squared** against English letter frequencies.
- **Periodic IC** for key-length clues (1–20).
- **Kasiski examination** for repeated substrings and likely keyword periods.
- **Caesar shift ranking** with a one-click link to try a suggested shift in the cipher tool.

Sample ciphertexts are included in `src/lib/samples.ts`.

---

## Learning platform

Each lesson page at `/learn/<slug>` teaches one method from first principles:

- **Watch it work:** a `StepPlayer` animates the algorithm step by step using SVG diagrams, byte strips, hash bit-diff grids and CSS animations (with `prefers-reduced-motion` support). No video or third-party animation library.
- **Full context:** when and where it began, who invented it, step-by-step mechanics, a verified worked example, advantages, flaws, known attacks, where it is used today, and a bottom-line verdict.
- **Hands-on playgrounds:** live Caesar and Vigenère encryptors (plus a one-click Vigenère key-length/key cracker on the long verified sample), a Base64 encode/decode tool with bit grouping, and a live WebCrypto HMAC-SHA-256 verifier with a tamper toggle.
- **Check yourself:** three-question quizzes per lesson; a perfect score records completion and quiz score in `localStorage` (`salakey:lesson-progress:v1`) and updates the progress bar on `/learn`.

Lessons are statically generated via `generateStaticParams` in `src/app/learn/[algorithm]/page.tsx` and their content lives in `src/lib/lessons.ts`. All `/learn/<slug>` URLs are included in `sitemap.ts`.

---

## Security model

- Every crypto operation goes through a single Next.js Server Action, `runCryptoTool` in `src/app/actions.ts`, validated with `cryptoRequestSchema` (`src/lib/crypto-shared.ts`). Server Actions are public POST endpoints, so all inputs are validated, with a **250,000-character** text limit and **2,000-character** key limit; errors return structured `CryptoResponse` objects rather than throwing.
- Inputs are never stored. `/analysis` runs entirely in the browser.
- Security headers and a Content-Security-Policy are configured in `next.config.ts`; TypeScript build errors are not ignored (`ignoreBuildErrors: false`).
- `SKG1` is a single-message envelope for an educational/practical tool — not a replacement for vetted production protocols (TLS, Argon2id, libsodium, TOTP/WebAuthn). Don't use legacy CBC, SHA-1 or MD5 for real secrets.

---

## Getting started

Requires **Node.js 20.9+** (Next.js 16).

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
npm run start       # serve the production build
```

Keep `package.json` and `package-lock.json` in sync: Vercel installs with `npm ci`, which fails on lockfile drift.

---

## Project structure

| Path | Role |
| --- | --- |
| `src/app/actions.ts` | `runCryptoTool` — the single `'use server'` action for cipher, hash/HMAC and encoding operations. |
| `src/lib/crypto-shared.ts` | Zod request schema, limits, algorithm metadata, shared response types (client-safe). |
| `src/lib/analysis.ts` | Pure browser-safe cryptanalysis helpers (IC, chi-squared, Kasiski, periodic IC, Caesar ranking). |
| `src/lib/samples.ts` | Verified ciphertext/plaintext/key examples shared across pages. |
| `src/lib/site.ts` | Canonical `SITE_URL`, `SITE_NAME`, developer and GitHub constants. |
| `src/lib/lessons.ts` | Content model for all 8 animated lessons (history, steps, worked examples, flaws, usage, quizzes, paths). |
| `src/components/CipherForm.tsx` | Controlled UI for cipher/hash/encode tabs; calls `runCryptoTool` directly. |
| `src/components/AnalysisTool.tsx` | Client-only frequency analysis workbench (`?text=` prefill). |
| `src/components/CopyButton.tsx` | Clipboard copy with transient feedback. |
| `src/components/lesson/` | `StepPlayer`, visualizers, `LessonQuiz`, `LessonProgress`, `LessonGrid`, shared visual parts. |
| `src/app/page.tsx` | Home: hero, JSON-LD `WebApplication`, `<CipherForm />`. |
| `src/app/analysis/page.tsx`, `src/app/learn/page.tsx` | Secondary routes with their own metadata. |
| `src/app/learn/[algorithm]/page.tsx` | Static-generated animated lesson pages (JSON-LD `LearningResource`, quiz, prev/next). |
| `src/app/layout.tsx` | Root metadata, OG/Twitter cards, skip link, fonts, ThemeProvider, Header/Footer. |
| `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `manifest.ts`, `robots.ts`, `sitemap.ts` | Next.js file-convention metadata routes. |
| `src/app/globals.css`, `tailwind.config.ts` | HSL color tokens and Tailwind theme. |
| `scripts/generate-icons.py` | Regenerates raster icons and `public/og-image.png` from the geometry of `icon.svg`. |
| `next.config.ts` | Security headers/CSP, `typescript.ignoreBuildErrors: false`. |

`apphosting.yaml` and `.idx/` are leftover Firebase/IDX workspace config; **Vercel is the active host**.

---

## Deployment

Hosted on **Vercel**. Pushing to `main` on `https://github.com/blessedsaunyama/sala-key.git` automatically builds and redeploys https://salakey.saunyamabt.dev.

Next.js is pinned to a patched 16.x release: Vercel blocks deployments containing versions vulnerable to [CVE-2025-66478](https://nextjs.org/blog/CVE-2025-66478).

---

## Regenerating icons

The brand mark is an indigo→violet gradient rounded square with a white key and teal center hole. `src/app/icon.svg` is the source of truth; to regenerate the PNG/ICO set and OpenGraph card:

```bash
python scripts/generate-icons.py   # requires Pillow
```

Do not duplicate metadata/icon files between `public/` and `src/app/` — Next.js file conventions own `/icon.svg`, `/favicon.ico`, `/apple-icon.png`, `/sitemap.xml`, `/robots.txt`, and `/manifest.webmanifest`.

---

## Agent guides

Coding agents should start with [`AGENTS.md`](AGENTS.md), referenced by `CLAUDE.md`, `.github/copilot-instructions.md`, and `.cursor/rules/salakey.mdc`. It documents invariants, the `SKG1` specification, styling tokens, and the Vercel workflow.

---

## Author

[Blessed T Saunyama](https://saunyamabt.dev) · [GitHub](https://github.com/blessedsaunyama)
