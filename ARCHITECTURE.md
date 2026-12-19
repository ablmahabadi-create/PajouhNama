# ARCHITECTURE — PajouhNama v3

## Active application

- `src/app/layout.tsx` and `src/app/[locale]/layout.tsx` provide the root and localized shells.
- `src/components/workspace-provider.tsx` owns browser-local workspace state and persistence.
- `src/components/site-shell.tsx` provides navigation, language switching, theme and shared chrome.
- `src/domain/catalog.ts` adapts the fictional fixtures in `src/data/` to typed domain objects.
- `src/domain/search.ts`, `date.ts`, `format.ts` and `validation.ts` contain the reusable domain logic.
- `src/i18n/request.ts` and `src/i18n/messages.ts` provide next-intl request/messages integration.

The data flow is: fixture → typed catalog/domain object → route/component → browser storage for personal state. There is no server business API, database or live source adapter in this phase.

## Legacy reference

Root `index.html`, `app.js`, `atlas.js`, `model.js`, `src/legacy-pages/`, `src/core/`, `src/ui/` and `legacy-offline/` are retained as reference material. They are not the active Next.js entry point. Old `dist/` output is not used by the active application or included in the source ZIP.

## Delivery

`next build` produces the application; `next start` runs it on a Node-compatible host. `scripts/package-zip.mjs` creates a source-only archive. CI runs lint, typecheck, unit tests, build, Playwright, smoke and ZIP packaging without a blocking server command.
