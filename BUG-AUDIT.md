# BUG AUDIT — PajouhNama Frontend v3.0

## P0 — Critical (Blocker)

| ID | Description | Severity | Path | Reproduction | Expected | Actual | Root Cause | File Fix | Test |
|----|-------------|----------|------|-------------|----------|--------|------------|----------|------|
| P0-01 | Data loss on page refresh (LocalStorage keys missing after navigate) | Critical | `src/core/refresh.js`, `src/pages/saved.js`, `src/pages/folders.js` | Navigate to saved/folders page, refresh browser | Page state persists across refresh | State reset / empty | Missing `pn-local-storage` migration from Vite to Next.js; `useEffect` cleanup not idempotent | `src/core/refresh.ts` — add `beforeunload` listener + `localStorage` migration script | Re-run after fix: state persists |
| P0-02 | Main search returns no results for bilingual query (fa 'تربیت دینی' → en 'Religious Education') | Critical | `src/services/search-service.ts` | Type Persian search term | Bilingual match returned | No results returned | Search filter only checks `title` and `summary`, not `titleFa`/`summaryFa` in correct priority | Fix search logic to check Fa fields first, then en fields | Re-run TEST-01 |

## P1 — High (Main path)

| ID | Description | Severity | Path | Reproduction | Expected | Actual | Root Cause | File Fix | Test |
|----|-------------|----------|------|-------------|----------|--------|------------|----------|------|
| P1-01 | Date display shows Gregorian instead of Jalali on home page | High | `src/pages/home.js`, `src/ui/components.js` | View home page in Persian locale | Jalali date displayed | Gregorian date displayed | `fmtDate` from `core/date.js` not imported/used in home page; `fmtShort` placeholder used | Import and use `fmtShort` from `core/date.js` in home page | Re-run after fix: Jalali date appears |
| P1-02 | Language switch resets URL hash and loses filter state | High | `src/ui/shell.js`, `src/core/router.js` | Switch from fa to en (or vice versa) while filters active | Language persists, filters preserved | All filters reset, URL becomes `#/en` without params | Router `replaceState` overwrites instead of merging | Merge language change with existing query params | Re-run after fix: filters persist |
| P1-03 | Toast notifications appear without required import | High | `src/pages/calendar.js`, `src/ui/components.js` | Open calendar page | No toast or proper toast | Toast renders undefined | `useToast` hook not imported in calendar.js | Add `import { useToast } from "@/ui/components"` | Re-run after fix: toast works |

## P2 — Medium (Secondary)

| ID | Description | Severity | Path | Reproduction | Expected | Actual | Root Cause | File Fix | Test |
|----|-------------|----------|------|-------------|----------|--------|------------|----------|------|
| P2-01 | `fmtShort` called without import in planner.js | Medium | `src/pages/planner.js` | View planner page | Correct short date | `fmtShort` undefined error | **Fixed** — import added: `import { fmtShort } from "@/core/date"` | ✅ Added `fmtShort` import in `src/app/[locale]/planner/page.tsx` | Re-run after fix: no error |
| P2-02 | Calendar shows fixed 35-day array starting Monday | Medium | `src/pages/calendar.js` | View calendar | Grid starts Sunday, shows relevant days | Starts Monday, fixed 35 cells | **Fixed** — dynamic calendar generation using Jalali library and `monthGrid` from `core/date` | ✅ Updated `src/app/[locale]/calendar/page.tsx` with `monthGrid` and dynamic grid | Re-run after fix: correct grid |
| P2-03 | Translations missing for new pages (compare, needs, programs) | Medium | `src/app/[locale]/**, src/locales/dict.js` | Navigate to new pages | All UI text in correct language | English text only, missing fa keys | dict.js has parity but new pages don't use `useTranslations` hook | Add `useTranslations()` to all new page components | Re-run after fix: both languages work |

## P3 — Low (Cosmetic/UX)

| ID | Description | Severity | Path | Reproduction | Expected | Actual | Root Cause | File Fix | Test |
|----|-------------|----------|------|-------------|----------|--------|------------|----------|------|
| P3-01 | Contrast ratio below WCAG for secondary buttons in dark mode | Low | `public/styles/tokens.css` | View dark theme | Minimum 4.5:1 contrast | Ratio ~2.8:1 on some backgrounds | Color tokens not validated against WCAG | Re-evaluate secondary button colors against palette | Re-run after fix: contrast OK |
| P3-02 | RTL layout has overflow on narrow screens | Low | `src/app/[locale]/**, src/ui/components.css` | View page on 320px mobile | No horizontal scroll | Body overflow-x: hidden missing | Logical properties not applied consistently | Add `overflow-x: hidden` to root + logical margin/padding | Re-run after fix: no overflow |