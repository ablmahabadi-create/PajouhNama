# PERFORMANCE REPORT

A final local Lighthouse run against the production build at `http://127.0.0.1:3001/fa` reported:

| Category | Score |
| --- | ---: |
| Performance | 90 |
| Accessibility | 100 |
| Best practices | 100 |
| SEO | 58 |

This is one synthetic local demo measurement after the final dependency update, not a real-user metric or a before/after comparison. No deployed baseline, trace or comparative baseline was available at this checkpoint. An earlier local run scored differently; it is not used as a performance claim.

The active app uses local fonts/assets, `next/image` in the shared shell/home and route-level code splitting supplied by Next.js. The demo uses a reserved `.invalid` site URL and `noindex` by default, which also affects the SEO score.

Repeat Lighthouse on the final extracted ZIP/deployment with a fixed fixture and record LCP, CLS, INP and payload before claiming a performance target. The full local JSON report is retained at `docs/lighthouse-fa.json` when present.
