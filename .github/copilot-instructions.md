# SalaKey — Copilot Instructions

Follow [AGENTS.md](../AGENTS.md) for all project conventions, architecture, crypto envelope specification, and deployment workflow.

Key reminders:
- React 18.3.1: never import `useActionState` from `react`.
- All crypto runs in `src/app/actions.ts` via `runCryptoTool` with Zod validation; use `node:crypto` for modern algorithms and CryptoJS only for legacy OpenSSL AES-CBC.
- Metadata files must not be duplicated between `public/` and `src/app/`.
- Vercel auto-deploys `main`; run `npm run typecheck` before pushing, not `npm run build` or tests unless asked.
