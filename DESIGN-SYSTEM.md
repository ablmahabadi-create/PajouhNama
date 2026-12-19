# DESIGN SYSTEM

- Tokens and light/dark palettes: `src/app/globals.css`.
- Typography: locally hosted Vazirmatn with system fallbacks.
- Layout: logical properties and `dir`/`lang` set by the localized layout; desktop and mobile navigation.
- Components: shared buttons, badges, cards, forms, dialogs, date pickers and workspace controls under `src/components/`.
- States: focus-visible outlines, error text, empty states, loading/error routes and reduced-motion-aware styles where applicable.
- Themes: `data-theme="light"` / `dark`, with system preference support in the workspace provider.

Automated axe checks cover key pages, but this is not a complete visual or WCAG audit. See `ACCESSIBILITY-REPORT.md`.
