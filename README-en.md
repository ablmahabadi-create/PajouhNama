# PajouhNama — Frontend v3

PajouhNama is a bilingual (Persian/English) research-opportunity discovery frontend built with Next.js App Router, React and TypeScript. The active routes are `/fa` and `/en`; the older vanilla/offline files are reference material only.

**Demo limitation:** all catalog records and submissions are fictional/local demo data. There is no backend, database, real authentication, admin/editorial panel, live source integration, email/SMS delivery or server-side persistence in this phase.

## Quick start

Use Node.js **22.12 or newer** and npm:

```sh
npm ci
npm run dev
```

For a production build and server:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run start
```

A Node-compatible host is required for server rendering. Configure `NEXT_PUBLIC_SITE_URL` for the deployment origin and enable `NEXT_PUBLIC_INDEXING=1` only when public indexing is intentional. See `.env.example`.

## GitHub Pages

The live demo is published from the `gh-pages` branch at https://ablmahabadi-create.github.io/PajouhNama/. Each push to `main` runs `.github/workflows/deploy-pages.yml`, builds the static export with `npm run build:pages` (base path `/PajouhNama`) and pushes `out/` to `gh-pages`. Preview the same layout locally:

```sh
npm run build:pages
npm run preview:pages   # http://127.0.0.1:3200/PajouhNama/
```

In the static export, search, compare, planner and folders read URL parameters in the browser. Folder detail pages use `/folders?folder=<id>`. A normal `npm run build` still produces the Node server build.

## Tests and browser setup

```sh
npm test                 # Vitest unit/component tests
npm run test:e2e         # Playwright with its own webServer
npm run smoke            # browser smoke flows against a running server
npm run check:links      # internal-link crawl against a running server
npm run screenshots      # review screenshots against a running server
```

`scripts/prepare-browser.mjs` resolves `BROWSER`, an existing Playwright Chromium, or the npm-distributed `@sparticuz/chromium`; it does not download a browser. For a separately started server:

```sh
npm run start -- --hostname 127.0.0.1 --port 3000
# in another terminal:
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3000 npm run test:e2e
NEXT_BASE_URL=http://127.0.0.1:3000 npm run smoke
```

See `TEST-REPORT.md` for actual results and checks not run.

## Structure and data

- `src/app/[locale]/` — active localized routes and metadata.
- `src/components/`, `src/domain/`, `src/i18n/` — UI, catalog/search/date logic and translations.
- `src/data/` — fictional fixtures; edit the relevant file to add an opportunity, discipline or country.
- `src/app/globals.css` — colors, fonts and logical RTL/LTR styles.
- `tests/`, `scripts/` — tests and reproducible verification utilities.

For a future live service, `src/domain/catalog.ts` and `FUTURE-API-CONTRACTS.md` are the integration starting points. No live API is called now.

## Legacy offline reference

Root legacy JavaScript, `src/legacy-pages/` and `legacy-offline/` are independent, inactive reference material. They do not replace the Next.js routes. The old `dist/` output is not the active build and is not included in the source ZIP. Offline execution of the legacy app is not verified in this delivery; the supported target is Next.js with Node.js.

## Local storage, limitations and licenses

Saved items, folders, notes, planner tasks, settings and form submissions are stored in browser `localStorage` under the active `pn2:state` key (with possible legacy migration). Clearing site data removes them. Do not enter sensitive personal information. Forms only demonstrate local validation/storage and do not claim real submission.

Authentication, roles, a database, editorial administration, live ingestion, live currency conversion, email/SMS alerts and backend processing are deferred. See `KNOWN-LIMITATIONS.md` and `DEFERRED-FEATURES.md`.

Vazirmatn is licensed under SIL OFL 1.1. Lucide icons are ISC licensed; some Feather-derived icons are MIT licensed. License texts are in `public/assets/`.

Persian guide: [README-fa.md](README-fa.md).
