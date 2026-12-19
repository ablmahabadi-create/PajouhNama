# Legacy offline reference — پژوه‌نما / PajouhNama

This directory is the independent reference location for the **previous offline generation** of
PajouhNama. It is not part of the Next.js App Router application and is never copied into
`public/` or the active Next.js bundle.

## What is preserved

The previous offline source remains in the repository at:

- `index.html`, `app.js`, `atlas.js`, `model.js` (legacy entry points)
- `src/main.js`, `src/core/`, `src/data/`, `src/services/`, `src/ui/`, `src/legacy-pages/`
- `public/styles/`, `public/assets/`, `public/data.js` (legacy styles, icons and fixtures)

The former `dist/` build output is not the active Next.js build and is not included in the
source ZIP. The old checkout also contained an empty, unmapped `legacy-offline` Gitlink
(`cfb6a39…`, with no `.gitmodules` entry); this directory now contains a real reference guide.

## Execution status

The supported delivery target is **Next.js with Node.js 22.12+**, not opening the old HTML file.
The legacy offline app has not been verified as a runnable deliverable in this refresh. Do not
use the root `index.html` or the old `dist/` output as a replacement for `/fa` and `/en` Next.js
routes. If an offline reference must be executed later, restore/build it separately from the
preserved source and record that as a separate legacy verification task.

## Active application and migration

The active application uses `src/app/[locale]/` and the typed modules in `src/domain/`. A small
legacy hash bridge sends old `#/fa/...` and `#/en/...` fragments to clean localized URLs. The
active workspace provider can read/migrate legacy `pn2:*` and `pn-*` browser-storage keys.

## Limitations

- Hash routes are legacy only; the Next.js app provides clean localized routes.
- No backend, database, admin panel, live external integration, email or SMS exists in either
  generation.
- The source ZIP excludes dependencies, caches, secrets, Git metadata and old build output.
