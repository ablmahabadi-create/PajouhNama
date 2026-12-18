# PROJECT STATUS — PajouhNama Frontend v3.0 (Next.js Migration)

## Baseline (main branch)
- SHA: `cfb6a39eea086f0ccd85f0b4a849cc0317041671`
- Branch: `main` → origin/main
- Working tree: clean
- Architecture: Vite 8 + vanilla JS ES modules, hash router, single IIFE bundle, offline `dist/index.html`
- Last phase completed on main: Phase 3 partial (design system, app shell, home page)

## Feature branch (current work)
- Branch: `feature/frontend-v3` (created from `cfb6a39`)
- Target: Next.js App Router + React + TypeScript strict · fa/en · Jalali DatePicker
- Return path: `git checkout main` (baseline preserved; no changes to main)

## Current phase
PHASE 1 — AUDIT (in progress) — documenting bugs in BUG-AUDIT.md, mapping existing src/pages, services, core to Next.js structure

## Done on feature/frontend-v3
- Branch created from `cfb6a39`
- Baseline recorded in PROJECT-STATUS.md

## Remaining (per v3 contract)
- PHASE 1: Complete audit, BUG-AUDIT.md, REQUIREMENTS-MATRIX.md update
- PHASE 2: Foundation & vertical slice (home ← search ← detail ← save), Next.js setup, TypeScript, CI
- PHASE 3-12: Design system, data, search, pages, workspace, actions, trust forms, responsive/a11y, testing, delivery
- Delivery: `PajouhNama-Frontend-v3.zip`, `legacy-offline/` reference copy, docs, screenshots

## Open decisions
- Browser (Chromium) not available in this VM; UI/visual tests recorded as Not Run
- Legacy Vite app must be isolated outside `src/pages` and `src/app` to avoid Next.js Pages Router conflict
