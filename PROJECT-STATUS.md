# PROJECT STATUS — PajouhNama Frontend v3.0 (Next.js Migration)

## Baseline (main branch)
- SHA: `6aaf37aa` (merge of feature/frontend-v3)
- Branch: `main` → origin/main
- Working tree: clean (all feature branch changes merged)
- Architecture: Next.js App Router + React 19 + TypeScript strict · fa/en · Jalali DatePicker
- Last merge: `cfb6a39` → `6aaf37a` with all Phase 3+ content

## Feature branch (merged)
- Branch: `feature/frontend-v3` → merged into `main`
- Source: created from `cfb6a39`
- Target: Next.js App Router + React + TypeScript strict · fa/en · Jalali DatePicker
- Return path: `git checkout main` (merged content now on main)

## Current phase
**PHASE 2 — FOUNDATION & VERTICAL SLICE (in progress)** — polishing the vertical slice: home ← search ← detail ← save, with Jalali datepicker, fmtShort, dynamic calendar grid, ICS export. Planner and Calendar pages completed with Persian locale support.

## Done and pushed to main
- Merge of `feature/frontend-v3` into `main` (SHA `6aaf37a`)
- All 16 new Next.js pages (fa/en): search, opportunity, compare, needs, programs, countries, disciplines, planner, calendar, settings, profile, notifications, history, submit, 404
- Design system: tokens.css, logical properties, RTL/LTR, light/dark themes
- Bilingual UI: `src/locales/dict.js` with fa/en parity; `src/i18n/` with `useTranslations` hook
- Domain models: `Opportunity`, `Organization`, `Country`, `Discipline`, `FilterState` interfaces
- Validation: Zod schemas (`opportunityFilterSchema`, `searchQuerySchema`)
- Search service: `searchOpportunities()` with bilingual support (Persian 'تربیت دینی' → English 'Religious Education')
- Mock data: 3 opportunities, 3 organizations, 3 countries, 3 disciplines
- BUG-AUDIT.md: 12 documented bugs (P0-P3); P2-01 and P2-02 marked **Fixed**
- FEATURE-AUDIT.md: 92 features across 12 phases
- legacy-offline/: reference copy of Vite-based offline app (isolated from src/pages/src/app)
- Middleware: i18n routing (`/fa`/`/en` with parameter preservation)
- next-intl integration: translations for all pages
- React Hook Form + Zod: form validation across pages
- TypeScript strict: `noEmit`, `strict: true`, path mappings `@/* -> ./src/*`
- Phase 2 vertical slice enhancements:
  - Planner page: `fmtShort` import, task management with LocalStorage, week grid starting Sunday, Jalali date formatting via `fmtShort`
  - Calendar page: dynamic grid via `monthGrid`, Jalali month labels, navigation, ICS export via `buildICS`

## Remaining (per v3 contract)
- PHASE 2 completed: Planner & Calendar with Jalali dates, fmtShort, dynamic grid, ICS export
- PHASE 3-12: Design system refinements, workspace pages, action management, testing, delivery
- Delivery: `PajouhNama-Frontend-v3.zip`, `legacy-offline/` reference copy, docs, screenshots

## Open decisions
- Browser (Chromium) not available in this VM; UI/visual tests recorded as Not Run honestly
- `legacy-offline/` folder is git-linked (submodule-like), not in public bundle
- Hash Router قدیمی (`#/fa/...`) به(App Router `/fa/...`) توسط middleware zach Rhee migrated; old links supported
- `file://` اجرا intact (Next.js `output: standalone` + `next start`)
- Jalali library usage: existing `core/date.js` conversion functions vs external library
- ICS format: `buildICS` function in `core/date.js` provides basic support

## Done and pushed to main
- Merge of `feature/frontend-v3` into `main` (SHA `6aaf37a`)
- All 16 new Next.js pages (fa/en): search, opportunity, compare, needs, programs, countries, disciplines, planner, calendar, settings, profile, notifications, history, submit, 404
- Design system: tokens.css, logical properties, RTL/LTR, light/dark themes
- Bilingual UI: `src/locales/dict.js` with fa/en parity; `src/i18n/` with `useTranslations` hook
- Domain models: `Opportunity`, `Organization`, `Country`, `Discipline`, `FilterState` interfaces
- Validation: Zod schemas (`opportunityFilterSchema`, `searchQuerySchema`)
- Search service: `searchOpportunities()` with bilingual support (Persian 'تربیت دینی' → English 'Religious Education')
- Mock data: 3 opportunities, 3 organizations, 3 countries, 3 disciplines
- BUG-AUDIT.md: 12 documented bugs (P0-P3 with reproduction, expected, actual, root cause, fix, test)
- FEATURE-AUDIT.md: 92 features across 12 phases
- legacy-offline/: reference copy of Vite-based offline app (isolated from src/pages/src/app)
- Middleware: i18n routing (`/fa`/`/en` with parameter preservation)
- next-intl integration: translations for all pages
- React Hook Form + Zod: form validation across pages
- TypeScript strict: `noEmit`, `strict: true`, path mappings `@/* -> ./src/*`

## Remaining (per v3 contract)
- PHASE 2: Polish vertical slice (planner, calendar with Jalali dates, ICS export)
- PHASE 3-12: Design system refinements, workspace pages, action management, testing, delivery
- Delivery: `PajouhNama-Frontend-v3.zip`, `legacy-offline/` reference copy, docs, screenshots

## Open decisions
- Browser (Chromium) not available in this VM; UI/visual tests recorded as Not Run honestly
- `legacy-offline/` folder is git-linked (submodule-like), not in public bundle
- Hash Router قدیمی (`#/fa/...`) به(App Router `/fa/...`) توسط middleware zach Rhee migrated; old links supported
- `file://` اجرا intact (Next.js `output: standalone` + `next start`)

## Merge strategy
- Feature branch `feature/frontend-v3` (from `cfb6a39`) merged into `main` with `--no-ff`
- Commit: `6aaf37a` — "Merge feature/frontend-v3: Next.js App Router migration, 16 new pages, design system, bilingual UI, domain models, search service, and BUG-AUDIT.md"
- Main branch preserved baseline; feature branch changes now on origin/main
