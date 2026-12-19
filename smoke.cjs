// Browser smoke test for the Next.js App Router build.
// Adapted from the previous file:// dist smoke test: the same concern areas
// (responsive overflow, both languages, search/filter counts, save/compare,
// planner, notes, profile, public forms, history) now run against real URLs.
// Usage: npm run smoke   (requires a running Next server; set NEXT_BASE_URL to override)
const assert = require("node:assert/strict");
const { existsSync, readFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { chromium } = require("playwright-core");

const baseURL = process.env.NEXT_BASE_URL || "http://127.0.0.1:3000";
const infoPath = join(tmpdir(), "pajouhnama-browser.json");

function launchOptions() {
  if (process.env.BROWSER) return { executablePath: process.env.BROWSER, args: ["--no-sandbox"] };
  if (existsSync(infoPath)) {
    const info = JSON.parse(readFileSync(infoPath, "utf8"));
    if (info.executablePath) {
      return {
        executablePath: info.executablePath,
        args: ["--no-sandbox"],
        env: { ...process.env, LD_LIBRARY_PATH: info.ldLibraryPath || process.env.LD_LIBRARY_PATH },
      };
    }
  }
  return { args: ["--no-sandbox"] };
}

(async () => {
  const browser = await chromium.launch({ ...launchOptions(), headless: true });
  const errors = [];
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(20000);
    page.on("pageerror", (error) => errors.push(error.message));

    for (const locale of ["fa", "en"]) {
      for (const width of [1440, 1024, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`${baseURL}/${locale}`);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(overflow <= 0, `${locale} overflow at ${width}px: ${overflow}`);
      }
      await page.setViewportSize({ width: 1280, height: 900 });
    }

    await page.goto(`${baseURL}/fa/search?q=energy`);
    await page.getByRole("link", { name: "English", exact: true }).click();
    await page.waitForURL(/\/en\/search\?q=energy/);

    await page.goto(`${baseURL}/en/search?collection=needs`);
    const needLinks = page.locator(".opportunity-card h3 a");
    // URL filters are applied client-side after mount; wait for the results.
    await needLinks.first().waitFor();
    const needHrefs = await needLinks.evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")));
    assert.ok(needHrefs.length > 0, "needs collection should not be empty");
    for (const href of needHrefs) assert.match(href || "", /\/need\//);
    await page.goto(`${baseURL}/en/search?collection=archive`);
    await page.locator(".opportunity-card").first().waitFor();
    assert.ok((await page.locator(".opportunity-card").count()) > 0, "archive collection should not be empty");

    await page.goto(`${baseURL}/en/opportunities`);
    const firstPath = await page.locator(".opportunity-card h3 a").first().getAttribute("href");
    assert.ok(firstPath, "opportunity detail link missing");
    await page.goto(`${baseURL}${firstPath}`);
    await page.locator(".detail-actions").getByRole("button", { name: "Save", exact: true }).click();
    await page.locator(".detail-actions").getByRole("button", { name: "Compare", exact: true }).click();
    await page.getByLabel("Personal note").fill("smoke note");
    await page.getByRole("button", { name: "Add note" }).click();
    await page.getByText("smoke note").waitFor();
    await page.reload();
    await page.getByText("smoke note").waitFor();

    await page.goto(`${baseURL}/en/planner`);
    await page.getByLabel("Task title").fill("smoke task");
    await page.getByRole("button", { name: "Add task" }).click();
    await page.getByText("smoke task").waitFor();

    await page.goto(`${baseURL}/en/profile`);
    await page.getByLabel("Display name").fill("Smoke Tester");
    await page.getByRole("button", { name: "Save profile" }).click();
    await page.reload();
    await page.waitForFunction(() => document.querySelector("#profile-name")?.value === "Smoke Tester");

    await page.goto(`${baseURL}/en/submit`);
    await page.getByLabel("Official link *").fill("https://example.org/call");
    await page.getByRole("button", { name: "Save locally" }).click();
    await page.getByText("Saved in this browser.").waitFor();

    await page.goto(`${baseURL}/en/calendar`);
    assert.ok(await page.locator(".calendar-grid").first().isVisible(), "calendar grid missing");

    await page.goto(`${baseURL}/en/history`);
    await page.locator(".task-list a").first().waitFor();

    const missing = await page.goto(`${baseURL}/en/no-such-page`);
    assert.equal(missing.status(), 404, "unknown route must return a real 404");

    assert.deepEqual(errors, [], `browser errors: ${errors.join("; ")}`);
    console.log("PASS: Next.js smoke flows completed without browser errors");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
