// Builds the static export that is published to GitHub Pages (gh-pages branch).
// The app is served from a project path: https://<user>.github.io/PajouhNama/
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const basePath = (process.env.PAGES_BASE_PATH || "/PajouhNama").replace(/\/+$/, "");
const siteUrl = (process.env.PAGES_SITE_URL || "https://ablmahabadi-create.github.io/PajouhNama").replace(/\/+$/, "");

const result = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_OUTPUT: "export",
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_SITE_URL: siteUrl,
    NEXT_PUBLIC_INDEXING: process.env.NEXT_PUBLIC_INDEXING || "0",
  },
});

if (result.status !== 0) process.exit(result.status ?? 1);

// GitHub Pages must not run Jekyll over the exported files (it would drop _next/).
const out = join(process.cwd(), "out");
mkdirSync(out, { recursive: true });
writeFileSync(join(out, ".nojekyll"), "");

// The root layout renders lang="fa" dir="rtl" for every page. Rewrite the
// English HTML files so the served markup matches the English locale before
// JavaScript loads (no language flash and no hydration mismatch).
let rewritten = 0;
for (const file of readdirSync(out, { recursive: true })) {
  const relative = file.toString().replaceAll("\\", "/");
  if (!relative.endsWith(".html")) continue;
  if (relative !== "en.html" && !relative.startsWith("en/")) continue;
  const full = join(out, relative);
  const html = readFileSync(full, "utf8");
  const next = html.replace('<html lang="fa" dir="rtl"', '<html lang="en" dir="ltr"');
  if (next !== html) {
    writeFileSync(full, next);
    rewritten += 1;
  }
}
console.log(`Static export ready in out/ for ${siteUrl}/ (basePath ${basePath}); ${rewritten} English HTML files set to lang="en" dir="ltr"`);
