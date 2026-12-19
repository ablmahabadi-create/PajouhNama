# PERFORMANCE REPORT

The latest local Lighthouse run (2026-12-19) against the production build at `http://127.0.0.1:3000/fa`, using Playwright Chromium 161 in headless mode in the Linux sandbox, reported:

| Category | Score |
| --- | ---: |
| Performance | 84 |
| Accessibility | 100 |
| Best practices | 96 |
| SEO | 58 |

Core timings from that run: FCP 1.1 s, LCP 1.1 s, CLS 0.025, Total Blocking Time 650 ms. The JSON is kept at `docs/lighthouse-fa.json`.

This is one synthetic local demo measurement, not a real-user metric or a before/after comparison. The earlier local run (2026-12-18, `http://127.0.0.1:3001/fa`) scored Performance 90 / Accessibility 100 / Best practices 100 / SEO 58. The difference is from a different sandbox run and is not used as a performance claim. No deployed baseline, trace or comparative baseline was available at this checkpoint.

The active app uses local fonts/assets, `next/image` in the shared shell/home and route-level code splitting supplied by Next.js. The demo uses a reserved `.invalid` site URL and `noindex` by default, which also affects the SEO score.

Repeat Lighthouse on the final extracted ZIP/deployment with a fixed fixture and record LCP, CLS, INP and payload before claiming a performance target. The full local JSON report is retained at `docs/lighthouse-fa.json` when present.
