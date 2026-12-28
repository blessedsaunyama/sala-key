# SalaKey — Agent Guide

Canonical instructions for coding agents working on this repository. Short pointers in `CLAUDE.md`, `.github/copilot-instructions.md` and `.cursor/rules/salakey.mdc` all refer here.

## Project at a glance

- **Live site:** https://salakey.saunyamabt.dev
- **Repo:** https://github.com/blessedsaunyama/sala-key.git (`main`)
- **Hosting:** **Vercel** — pushing to `main` automatically redeploys the live site. (`apphosting.yaml` and `.idx/dev.nix` are leftover Firebase/IDX config; Vercel is the active host.)
- **Stack:** Next.js 16.5.3 App Router, **React 19.3.1** (Node ≥ 20.9 required), TypeScript strict, Tailwind CSS 3, shadcn/ui (Radix), Recharts, Lucide, Zod 3, `node:crypto` + CryptoJS (legacy CBC only). Next.js is pinned to a patched 16.x release because Vercel blocks deployments on versions vulnerable to CVE-2025-66478.
- **Author:** Blessed T Saunyama (https://saunyamabt.dev). “Sala” is Finnish for *secret*.

## Layout

| Path | Role |
| --- | --- |
| `src/app/actions.ts` | `runCryptoTool` — the single `'use server'` action for cipher, hash/HMAC and encoding operations. |
| `src/lib/crypto-shared.ts` | Zod request schema, limits, algorithm metadata, shared response types. Safe on client. |
| `src/lib/analysis.ts` | Pure browser-safe cryptanalysis helpers (IC, chi-squared, Kasiski, periodic IC, Caesar ranking). |
| `src/lib/samples.ts` | Verified ciphertext/plaintext/key examples shared across UI pages. |
| `src/lib/site.ts` | Canonical `SITE_URL`, `SITE_NAME`, developer/GitHub constants. |
| `src/lib/lessons.ts` | Full content model for the 8 animated lessons (history, steps, worked examples, flaws, usage, quizzes, paths). |
| `src/components/CipherForm.tsx` | Controlled UI for cipher/hash/encode tabs; calls `runCryptoTool` directly. |
| `src/components/AnalysisTool.tsx` | Client-only frequency analysis workbench (URL prefill via `?text=`). |
| `src/components/CopyButton.tsx` | Clipboard copy with transient feedback. |
| `src/components/lesson/` | Learning platform UI: `StepPlayer`, 8 `VisualKind` visualizers (`ClassicalVisuals`, `ModernVisuals`, `HashVisuals`, `LessonVisual`), `LessonQuiz`, `LessonProgress`, `LessonGrid`, `status-badge`, `visual-parts`. |
| `src/app/page.tsx` | Home: hero, JSON-LD `WebApplication`, `<CipherForm />`. |
| `src/app/analysis/page.tsx`, `src/app/learn/page.tsx` | Secondary routes with their own metadata. |
| `src/app/learn/[algorithm]/page.tsx` | Static-generated animated lesson pages for all 8 slugs (`generateStaticParams`, `generateMetadata`, JSON-LD `LearningResource`). |
| `src/app/layout.tsx` | Root metadata (`metadataBase`, OG/Twitter, skip link), Google Fonts links, ThemeProvider, Header/Footer. |
| `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `manifest.ts`, `robots.ts`, `sitemap.ts` | Next.js file-convention metadata routes. |
| `scripts/generate-icons.py` | Pillow script that regenerates all raster icons + `public/og-image.png` from the same geometry as `icon.svg`. |
| `next.config.ts` | Security headers/CSP, `typescript.ignoreBuildErrors: false`. |

## Critical invariants (do not break these)

1. **React 19.3.1 with controlled server-action state.** `CipherForm` intentionally uses controlled state + async handlers calling `runCryptoTool` directly (it originally broke on React 18 because it imported React-19-only `useActionState`). Keep this pattern or upgrade `react` and `react-dom` together with `next`; Next.js 16 requires Node ≥ 20.9. Import `ThemeProviderProps` from `next-themes` directly (v0.4.6 no longer exports `next-themes/dist/types`).
2. **Server Actions are public POST endpoints.** Always validate input with `cryptoRequestSchema` in `src/app/actions.ts`, enforce `MAX_INPUT_CHARS` (250,000) and key length (2,000), and return structured `CryptoResponse` errors instead of throwing.
3. **Do not duplicate metadata files across `public/` and `src/app/`.** Next.js uses file conventions for `/icon.svg`, `/favicon.ico`, `/apple-icon.png`, `/sitemap.xml`, `/robots.txt`, `/site.webmanifest`, `/manifest.webmanifest`. Having both `public/robots.txt` and `src/app/robots.ts` (or `public/favicon.ico` and `src/app/favicon.ico`) causes route conflicts. Keep canonical URL constants in `src/lib/site.ts` — never hardcode `ciphersafe.saunyamabt.dev`.
4. **Modern crypto belongs in `node:crypto`.** `serverExternalPackages`/Node runtime is required for `node:crypto` in server actions; keep `src/lib/analysis.ts` and client components free of `node:*` imports. CryptoJS is kept **only** for OpenSSL/CryptoJS AES-CBC (`U2FsdGVkX1…`) compatibility. CryptoJS's `SHA3` is original Keccak, **not** FIPS 202 SHA3 — use Node `sha3-256` / `sha3-512` (verified vector: `SHA3-256("Hello World") = e167f68d6563d75bb25f3aa49c29ef612d41352dc00606de7cbd630bb2665f51`).
5. **SKG1 envelope (AES-256-GCM) format:** Base64 of
   `"SKG1"` (4 B) · PBKDF2 iterations (4 B unsigned big-endian) · salt (16 B) · IV (12 B) · GCM auth tag (16 B) · ciphertext.
   Key derivation: `pbkdf2Sync(passphraseUtf8, salt, iterations, 32, 'sha256')` with `PBKDF2_ITERATIONS = 600_000` (OWASP 2023), accepted range `10_000 … 5_000_000` on decrypt so old envelopes remain readable if the default changes. Decryption rejects wrong passphrases/tampering via `createDecipheriv('aes-256-gcm', ...).setAuthTag(tag).final()`. Legacy decryption accepts `SKG1` or `Salted__` (OpenSSL) prefixes; trim/whitespace-tolerant Base64 decoding; strict UTF-8 output.
6. **Classical cipher behaviour:** Vigenère A–Z keyword only; only letters are shifted and only letters advance the key. Caesar shift 1–25, preserves case/punctuation. Verify sample vectors in `src/lib/samples.ts` if touching these.
7. **Digest verification** uses `crypto.timingSafeEqual` after equal-length check; support hex and Base64.
8. **Accessibility:** every `<main>` has `id="main-content"` (skip link target); labels are associated with inputs; Radix `RadioGroup` options use `peer` + `Label` with `peer-data-[state=checked]` rather than `has-[]`.
9. **Lessons & animations:** lesson data lives in `src/lib/lessons.ts` and visualizers are SVG/CSS/Tailwind driven by `StepPlayer` (no video or animation library). Keep `sk-*` keyframes and `prefers-reduced-motion` handling in `src/app/globals.css`; visualizers must stay free of `node:*` imports because Next.js also renders client components during SSR. Quiz completion is stored in `localStorage` under `salakey:lesson-progress:v1`.

## Styling & icons

- Brand mark: indigo→violet gradient rounded square (`#4338CA → #6D28D9 → #7C3AED`) with a white key and teal (`#2DD4BF`) center hole. Source of truth: `src/app/icon.svg`; raster equivalents from `python scripts/generate-icons.py` (requires Pillow).
- Tailwind color tokens in `src/app/globals.css` use HSL triplets consumed by `tailwind.config.ts` (`hsl(var(--primary))`, etc.). Fix tokens there — not by hardcoding colors. Sidebar tokens are defined even though no sidebar is currently rendered.
- `--accent` is a subtle tint (not saturated cyan), `--muted` is a soft neutral.

## Working workflow

```bash
npm ci
npm run typecheck   # tsc --noEmit — fast static check
npm run dev         # http://localhost:9002
```

The owner tests changes on the **live Vercel build**; do **not** run `npm run build` or test suites unless explicitly asked. Keep `npm run typecheck` green before pushing, and keep `package.json` and `package-lock.json` in sync (Vercel uses `npm ci`, which fails on drift).

Commit and push to `main` when the work is ready; Vercel redeploys automatically. Use git identity `Blessed T Saunyama <blessedsaunyama@users.noreply.github.com>` if none is configured locally.
