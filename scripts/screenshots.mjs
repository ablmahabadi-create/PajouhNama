// Captures review screenshots of the main pages into screenshots/.
// Start a Next.js server first, then run: npm run screenshots
import { mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const baseURL = process.env.NEXT_BASE_URL || "http://127.0.0.1:3000";
const info = JSON.parse(readFileSync(join(tmpdir(), "pajouhnama-browser.json"), "utf8"));
const output = join(process.cwd(), "screenshots");
mkdirSync(output, { recursive: true });

const browser = await chromium.launch({
  executablePath: info.executablePath || undefined,
  args: ["--no-sandbox"],
  headless: true,
  env: { ...process.env, LD_LIBRARY_PATH: info.ldLibraryPath || process.env.LD_LIBRARY_PATH },
});

const shots = [
  { name: "home-fa-desktop", path: "/fa", width: 1440 },
  { name: "home-en-desktop", path: "/en", width: 1440 },
  { name: "home-fa-mobile", path: "/fa", width: 390 },
  { name: "home-en-mobile", path: "/en", width: 390 },
  { name: "search-fa-desktop", path: "/fa/search?q=energy", width: 1440 },
  { name: "search-en-desktop", path: "/en/search?q=energy", width: 1440 },
  { name: "filters-fa-mobile", path: "/fa/search?q=energy", width: 390 },
  { name: "opportunities-en-desktop", path: "/en/opportunities", width: 1440 },
  { name: "watchlist-en-desktop", path: "/en/watchlist", width: 1440 },
  { name: "planner-fa-desktop", path: "/fa/planner", width: 1440 },
  { name: "calendar-fa-desktop", path: "/fa/calendar", width: 1440 },
  { name: "organizations-en-desktop", path: "/en/organizations", width: 1440 },
];

async function capture(page, name) {
  await page.screenshot({ path: join(output, `${name}.png`), fullPage: false });
  console.log(`screenshots/${name}.png`);
}

try {
  const page = await browser.newPage();
  for (const shot of shots) {
    await page.setViewportSize({ width: shot.width, height: 1000 });
    await page.goto(`${baseURL}${shot.path}`, { waitUntil: "networkidle" });
    await capture(page, shot.name);
  }

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${baseURL}/en/opportunities`, { waitUntil: "networkidle" });
  const detail = await page.locator(".opportunity-card h3 a").first().getAttribute("href");
  await page.goto(`${baseURL}${detail}`, { waitUntil: "networkidle" });
  await capture(page, "opportunity-detail-en-desktop");

  const organization = await page.goto(`${baseURL}/en/organizations`, { waitUntil: "networkidle" }).then(() =>
    page.locator(".catalog-card h2 a").first().getAttribute("href"),
  );
  await page.goto(`${baseURL}${organization}`, { waitUntil: "networkidle" });
  await capture(page, "organization-en-desktop");

  await page.goto(`${baseURL}/en/compare`, { waitUntil: "networkidle" });
  await capture(page, "compare-en-desktop");

  await page.goto(`${baseURL}/en`, { waitUntil: "networkidle" });
  const darkButton = page.getByRole("button", { name: "Dark theme", exact: true });
  if (await darkButton.count()) await darkButton.click();
  await capture(page, "home-en-dark-desktop");
} finally {
  await browser.close();
}
