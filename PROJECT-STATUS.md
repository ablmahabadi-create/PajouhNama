# PROJECT STATUS — PajouhNama Frontend v2.0

## Current phase
PHASE 1 — AUDIT (complete, pending next phase)

## Baseline
- Commit `1469441`, branch `main` at start.
- Vite 8 + vanilla JS IIFE bundle, offline `dist/index.html`, 12 sample opportunities + 3 archive rows.
- No browser (Chromium) available in the build VM; `smoke.cjs` could not be executed during audit.

## Files changed (phase 1)
- Added `FEATURE-AUDIT.md`
- Added `REQUIREMENTS-MATRIX.md`
- Added `PROJECT-STATUS.md`

## Completed
- Read master prompt (all 65 sections) and all baseline source files.
- Feature inventory, defect list, architecture decision.
- Requirement matrix with baseline/final status for 138 requirement rows.

## Next phase (2 — FOUNDATION)
- `src/core`: i18n, storage adapter (versioned, memory fallback), store, hash router, date module (Jalali + test clock), money module, normalization, DOM helpers.
- Service layer with Promise-based mock services.
- Keep old `pn-*` localStorage data via migration.
- Isolate legacy admin code behind `FEATURES.admin=false`.

## Architectural decisions
- Stay on Vite + vanilla ES modules for offline `file://` capability and low payload.
- Hash routes `#/{fa|en}/{route}` so every page is refreshable/shareable offline.
- Bilingual data strings stored as `fa|en`; UI strings in `src/locales`.
- Mock services return Promises; pages never read fixtures or storage directly.
