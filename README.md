# PajouhNama / پژوه‌نما

A bilingual (Persian/English) research-opportunity discovery frontend built with Next.js App Router, React and TypeScript. The active application is under `src/app/`; the older vanilla/offline files are reference material only.

> **Demo status:** all catalog records and submissions are fictional/local demo data. This is a frontend-only delivery, not a production service with authentication, a database, live sources or an admin panel.

## Quick start

Requirements: Node.js **22.12 or newer** and npm.

```sh
npm ci
npm run dev
```

Open the local Next.js server in a browser. The localized routes are `/fa` and `/en`.

## Production

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run start
```

`next start` requires a Node-compatible host. Set `NEXT_PUBLIC_SITE_URL` to the real deployment origin and `NEXT_PUBLIC_INDEXING=1` only when the demo is ready for public indexing; see `.env.example`.

## GitHub Pages

The live demo is published from the `gh-pages` branch at https://ablmahabadi-create.github.io/PajouhNama/. Every push to `main` runs `.github/workflows/deploy-pages.yml`, which builds a static export (`npm run build:pages`, base path `/PajouhNama`) and force-pushes `out/` to `gh-pages`. `scripts/preview-pages.mjs` serves the same layout locally:

```sh
npm run build:pages
npm run preview:pages   # http://127.0.0.1:3200/PajouhNama/
```

In the static export, search, compare, planner and folder filters read the URL in the browser. Folder detail pages use `/folders?folder=<id>` instead of `/folders/<id>`. `NEXT_OUTPUT=export` is set by the build script; normal `npm run build` stays a Node server build.

## Tests and browser setup

```sh
npm test                 # Vitest unit/component tests
npm run test:e2e         # Playwright; starts its own web server
npm run smoke            # browser smoke flows against a running server
npm run check:links      # crawl internal links against a running server
npm run screenshots      # capture review screenshots against a running server
```

The browser resolver first uses `BROWSER`, then an already-installed Playwright Chromium, then the npm-distributed `@sparticuz/chromium`. No browser download is required by the resolver. For a manually started production server:

```sh
npm run start -- --hostname 127.0.0.1 --port 3000
# in another terminal, with the desired base URL:
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npm run test:e2e
NEXT_BASE_URL=http://127.0.0.1:3000 npm run smoke
```

## Source ZIP

```sh
npm run package:zip
```

This creates `PajouhNama-Frontend-v3.zip` from the source tree, excluding dependencies, caches, secrets, Git metadata and old build output. The ZIP is a source artifact; it is not a prebuilt deployment. Extract it, run `npm ci`, and repeat the checks above. The archive is intentionally ignored by Git (`.zip`).

## Project structure

- `src/app/[locale]/` — active localized App Router routes and metadata.
- `src/components/`, `src/domain/`, `src/i18n/` — workspace UI, catalog/search/date logic and translations.
- `src/data/` — fictional catalog fixtures used by the active app.
- `tests/` — Vitest and Playwright tests.
- `scripts/` — browser, link-check, screenshot and source-ZIP utilities.
- `legacy-offline/`, `src/legacy-pages/`, root legacy JavaScript — old reference code, not the active Next.js entry point.

## Data and storage

Catalog data is local fixture data. Saved opportunities, folders, notes, planner tasks, settings and form submissions use browser `localStorage` (the active workspace key is `pn2:state`; legacy keys may be migrated). Clearing site data removes this information. Do not enter sensitive personal data.

## Limitations and licenses

There is no backend, real authentication, editorial/admin workflow, live external ingestion, email/SMS delivery or server-side persistence. See `KNOWN-LIMITATIONS.md`, `DEFERRED-FEATURES.md` and `TEST-REPORT.md` for the precise verification status.

Third-party assets include Vazirmatn (SIL OFL 1.1) and Lucide icons (ISC; some Feather-derived icons under MIT). License texts remain in `public/assets/`.

Persian guide: [README-fa.md](README-fa.md).
