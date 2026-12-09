# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arcade Vault: an online platform to play games and compete for the highest score. The README (in Spanish) says development follows Spec Driven Design using the `/spec` and `/spec-impl` skills from `Klerith/fernando-skills` (install: `npx skills@latest add Klerith/fernando-skills`). The codebase is currently still the create-next-app scaffold.

## Commands

- `npm run dev`: dev server (Turbopack)
- `npm run build` / `npm start`: production build / serve
- `npm run lint`: ESLint 10 flat config (`eslint.config.mjs`); single file: `npx eslint path/to/file.tsx`
- `npx tsc --noEmit`: type-check
- No test framework is configured yet.

## Architecture notes

- Next.js 16.5.1 and React 19.3, App Router in `app/` (no `src/`). Path alias `@/*` maps to the repo root.
- **Read `node_modules/next/dist/docs/` before writing Next.js code** (see `AGENTS.md`): this version has breaking changes versus common training data.
- `next.config.ts` enables `cacheComponents: true` (Cache Components model: uncached dynamic data must be handled per the docs, e.g. Suspense or `use cache`), `partialPrefetching: true`, and `experimental.agentFeedback: true`.
- Tailwind v4 is wired through a Turbopack rule using the `@tailwindcss/turbopack` loader for `*.css` (not PostCSS). Theme tokens live in `app/globals.css` under `@theme inline`; fonts (Geist) are set up in `app/layout.tsx`.
- `app/layout.tsx` uses the globally available generated type `LayoutProps<"/">` (no import needed).

## AGENTS.md

`next dev` writes and restores the block in `AGENTS.md`; don't remove it, and commit it with your changes. It also asks for a Next.js feedback reporting pass before the final response if meaningful Next.js issues were hit (`npx --no-install next internal agent-feedback-instructions`).
