// Crawls internal links from the main routes and verifies their HTTP status.
// Usage: node scripts/prepare-browser.mjs && node scripts/check-links.mjs
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const baseURL = process.env.NEXT_BASE_URL || "http://127.0.0.1:3000";
const info = JSON.parse(readFileSync(join(tmpdir(), "pajouhnama-browser.json"), "utf8"));

const PUBLIC_PATHS = [
  "", "/search", "/opportunities", "/needs", "/programs", "/organizations", "/countries",
  "/disciplines", "/compare", "/submit", "/suggest-link", "/sources", "/coverage",
  "/methodology", "/report", "/correction", "/about", "/contact", "/help", "/faq",
  "/privacy", "/terms", "/accessibility",
];

const browser = await chromium.launch({
  executablePath: info.executablePath || undefined,
  args: ["--no-sandbox"],
  headless: true,
  env: { ...process.env, LD_LIBRARY_PATH: info.ldLibraryPath || process.env.LD_LIBRARY_PATH },
});

const seeds = new Set();
for (const locale of ["fa", "en"]) {
  for (const path of PUBLIC_PATHS) seeds.add(`/${locale}${path}`);
}

const context = await browser.newContext();
const page = await context.newPage();
const links = new Map();

try {
  for (const seed of seeds) {
    const response = await page.goto(`${baseURL}${seed}`, { waitUntil: "domcontentloaded" });
    if (!response || response.status() >= 400) {
      console.log(`SEED ERROR ${seed} -> ${response?.status()}`);
      continue;
    }
    const hrefs = await page.locator("a[href]").evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")));
    for (const href of hrefs) {
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) continue;
      const url = new URL(href, baseURL);
      if (url.origin !== baseURL) continue;
      if (url.pathname.startsWith("/_next/")) continue;
      links.set(url.pathname, url.pathname);
    }
  }

  // Add representative dynamic detail routes discovered from the catalogs.
  await page.goto(`${baseURL}/en/opportunities`, { waitUntil: "domcontentloaded" });
  const detailHrefs = await page.locator(".opportunity-card h3 a").evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")));
  for (const href of detailHrefs.slice(0, 5)) if (href) links.set(new URL(href, baseURL).pathname, href);

  const broken = [];
  const redirected = [];
  let checked = 0;
  for (const path of links.keys()) {
    const response = await context.request.get(`${baseURL}${path}`, { maxRedirects: 5 });
    checked += 1;
    if (response.status() >= 400) broken.push(`${path} -> ${response.status()}`);
    else if (response.status() >= 300) redirected.push(`${path} -> ${response.status()}`);
  }

  console.log(`Checked ${checked} unique internal paths from ${seeds.size} seed pages.`);
  if (redirected.length) console.log(`Redirects (${redirected.length}):\n${redirected.slice(0, 20).join("\n")}`);
  if (broken.length) {
    console.error(`BROKEN LINKS (${broken.length}):\n${broken.join("\n")}`);
    process.exitCode = 1;
  } else {
    console.log("PASS: no broken internal links");
  }
} finally {
  await browser.close();
}
