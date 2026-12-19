import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const axePath = join(process.cwd(), "node_modules/axe-core/axe.min.js");

async function firstOpportunityPath(page: Page, locale = "en"): Promise<string> {
  await page.goto(`/${locale}/opportunities`);
  const href = await page.locator(".opportunity-card h3 a").first().getAttribute("href");
  expect(href).toBeTruthy();
  return href!;
}

async function runAxe(page: Page) {
  if (!existsSync(axePath)) throw new Error("axe-core is not installed");
  await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(async () => {
    const axe = (window as unknown as {
      axe: { run: (context: Document) => Promise<{ violations: Array<{ id: string; impact: string | null; nodes: unknown[] }> }> };
    }).axe;
    const { violations } = await axe.run(document);
    return violations.map((violation) => ({ id: violation.id, impact: violation.impact, nodes: violation.nodes.length }));
  });
  return result;
}

test("home renders in both locales with correct direction and no mobile overflow", async ({ page }) => {
  await page.goto("/fa");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("h1").first()).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("h1").first()).toContainText("Find funding");
});

test("language switch keeps the current path and query", async ({ page }) => {
  await page.goto("/fa/search?q=energy");
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/search\?q=energy/);
});

test("search filters collections and validates URL dates", async ({ page }) => {
  await page.goto("/en/search?collection=needs");
  const links = page.locator(".opportunity-card h3 a");
  await expect(links).toHaveCount(8);
  const hrefs = await links.evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")));
  expect(hrefs).toHaveLength(8);
  for (const href of hrefs) expect(href).toContain("/need/");

  await page.goto("/en/search?dueFrom=21%2F03%2F2025&dueTo=2025-13-40&page=-2");
  await expect(page.locator(".results-count")).toBeVisible();
  await expect(page.locator("#dueFrom, input[name='dueFrom']").first()).toHaveValue("");

  await page.goto("/en/search?dueFrom=2025-04-01&dueTo=2025-03-01");
  await expect(page.locator(".field-error")).toContainText("reversed");
});

test("detail save, compare, watchlist, note and history persist after reload", async ({ page }) => {
  const firstPath = await firstOpportunityPath(page);
  await page.goto(firstPath);
  const detailActions = page.locator(".detail-actions");
  await detailActions.getByRole("button", { name: "Save", exact: true }).click();
  await expect(detailActions.getByRole("button", { name: "Saved", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Add to watchlist" }).click();
  await expect(page.getByRole("button", { name: "Remove from watchlist" })).toBeVisible();

  await page.getByLabel("Personal note").fill("Remember the guidelines");
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(page.getByText("Remember the guidelines")).toBeVisible();

  await page.reload();
  await expect(page.locator(".detail-actions").getByRole("button", { name: "Saved", exact: true })).toBeVisible();
  await expect(page.getByText("Remember the guidelines")).toBeVisible();

  await detailActions.getByRole("button", { name: "Compare", exact: true }).click();
  await page.goto("/en/opportunities");
  const secondPath = await page.locator(".opportunity-card h3 a").nth(1).getAttribute("href");
  await page.goto(secondPath!);
  await page.locator(".detail-actions").getByRole("button", { name: "Compare", exact: true }).click();
  await page.goto("/en/compare");
  await expect(page.locator("table").first()).toBeVisible();
  await expect(page.locator("table thead th")).toHaveCount(3);
  await page.getByLabel("Only differences").check();
  await expect(page.locator("table").first()).toBeVisible();

  await page.goto("/en/history");
  await expect(page.locator(".task-list a").first()).toBeVisible();
  await page.goto("/en/watchlist");
  await expect(page.locator(".opportunity-card").first()).toBeVisible();
});

test("planner accepts Jalali and Gregorian dates and calendar exports ICS", async ({ page }) => {
  const faPath = await firstOpportunityPath(page, "fa");
  const faId = faPath.split("/")[3];
  await page.goto(`/fa/planner?opportunity=${faId}`);
  await page.getByLabel("عنوان وظیفه").fill("مطالعه راهنمای نمونه");
  await page.locator(".date-input-row input").fill("۱۴۰۵/۰۱/۰۱");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "افزودن وظیفه" }).click();
  await expect(page.locator(".task-row").first()).toContainText("۱۴۰۵/۰۱/۰۱");

  const enPath = await firstOpportunityPath(page);
  const id = enPath.split("/")[3];
  await page.goto(`/en/planner?opportunity=${id}`);
  await page.getByLabel("Task title").fill("Read the sample guidelines");
  // The shared date picker defaults to the Jalali calendar in both locales.
  await page.locator(".date-input-row input").fill("1405/01/01");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Add task" }).click();
  await expect(page.getByText("Read the sample guidelines")).toBeVisible();
  // The picker accepts Jalali input; the English list shows the same day in Gregorian.
  await expect(page.locator(".task-row", { hasText: "Read the sample guidelines" })).toContainText("2026/03/21");
  const storedTasks = await page.evaluate(
    () => JSON.parse(window.localStorage.getItem("pn2:state") || "{}").personal?.tasks || [],
  );
  expect(
    storedTasks.some(
      (task: { title: string; dueDate: string }) =>
        task.title === "Read the sample guidelines" && task.dueDate === "2026-03-21",
    ),
  ).toBe(true);

  await page.goto("/en/calendar");
  await expect(page.locator(".calendar-grid").first()).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download ICS" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("pajouhnama-calendar.ics");
  const path = await download.path();
  const ics = await readFile(path!, "utf8");
  expect(ics).toContain("BEGIN:VCALENDAR");
  expect(ics).toContain("BEGIN:VEVENT");
});

test("folders, saved searches and local notifications work end to end", async ({ page }) => {
  await page.goto("/en/folders");
  await page.getByLabel("Folder name").fill("Shortlist");
  await page.getByRole("button", { name: "Create folder" }).click();
  await expect(page.getByRole("link", { name: "Shortlist" })).toBeVisible();

  const firstPath = await firstOpportunityPath(page);
  await page.goto(firstPath);
  await page.getByLabel("Shortlist").check();

  await page.goto("/en/folders");
  await page.getByRole("link", { name: "Shortlist" }).click();
  await expect(page).toHaveURL(/\/en\/folders\?folder=folder-/);
  await expect(page.locator(".opportunity-card").first()).toBeVisible();

  await page.goto("/en/search?q=energy");
  await page.getByLabel("Save this search").fill("Energy watch");
  await page.getByRole("button", { name: "Save locally" }).click();
  await page.goto("/en/saved-searches");
  await expect(page.getByText("Energy watch")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept("Energy renamed"));
  await page.getByRole("button", { name: "Rename" }).first().click();
  await expect(page.getByText("Energy renamed")).toBeVisible();
  await page.getByRole("link", { name: "Run" }).first().click();
  await expect(page).toHaveURL(/\/en\/search\?q=energy/);

  const firstDetail = await firstOpportunityPath(page);
  await page.goto(firstDetail);
  await page.getByRole("button", { name: "Add to watchlist" }).click();
  await page.goto("/en/watchlist");
  await page.getByRole("button", { name: "Generate sample alerts" }).click();
  await page.goto("/en/notifications");
  await expect(page.locator(".task-list").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark all read" })).toBeVisible();
});

test("public forms validate input and store submissions only in the browser", async ({ page }) => {
  await page.goto("/en/contact");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(page.locator(".field-error")).toBeVisible();
  await page.getByLabel("Email *").fill("researcher@example.org");
  await page.getByLabel("Message *").fill("A sample question");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(page.getByText("Saved in this browser.")).toBeVisible();
  const submissions = await page.evaluate(() => JSON.parse(window.localStorage.getItem("pn2:submissions") || "[]"));
  expect(submissions).toHaveLength(1);

  await page.goto("/en/report");
  await page.getByLabel("Official link *").fill("javascript:alert(1)");
  await page.getByRole("button", { name: "Save locally" }).click();
  await expect(page.locator(".field-error")).toBeVisible();
});

test("local 404 is a real status and legacy hash links are bridged", async ({ page }) => {
  const response = await page.goto("/en/no-such-page");
  expect(response?.status()).toBe(404);

  const firstPath = await firstOpportunityPath(page);
  const [, , , id, slug] = firstPath.split("/");
  await page.goto(`/#/en/opportunity/${id}/${slug}`);
  await expect(page).toHaveURL(new RegExp(`/en/opportunities/${id}/${slug}$`));
});

test("demo SEO policy, canonical, hreflang, robots and sitemap are reproducible", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en$/);
  await expect(page.locator('link[hreflang="fa"]')).toHaveAttribute("href", /\/fa$/);
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", /\/en$/);

  const robots = await (await page.request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /");
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/en/search");
  expect(sitemap).toContain("/fa/opportunities/");
});

test("back from detail keeps search filters and result position (TEST-08)", async ({ page }) => {
  await page.goto("/en/search?q=energy&sort=deadline");
  const cards = page.locator(".opportunity-card h3 a");
  await expect(cards).toHaveCount(12);
  const target = cards.nth(6);
  await target.scrollIntoViewIfNeeded();
  await target.click();
  await expect(page.locator(".detail-actions")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/search\?q=energy&sort=deadline/);
  await expect(cards).toHaveCount(12);
  await expect(page.locator("#search-query")).toHaveValue("energy");
  await expect(page.locator(".sort-select")).toHaveValue("deadline");
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});

test("mobile comparison stays usable without page overflow (TEST-16)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/opportunities");
  const hrefs = await page
    .locator(".opportunity-card h3 a")
    .evaluateAll((anchors) => anchors.slice(0, 2).map((anchor) => anchor.getAttribute("href") || ""));
  const ids = hrefs.map((href) => {
    const parts = href.split("/").filter(Boolean);
    return parts[parts.indexOf("opportunities") + 1];
  });
  expect(ids.every(Boolean)).toBe(true);
  await page.goto(`/en/compare?id=${ids.join(",")}`);
  await expect(page.locator(".table-scroll table")).toBeVisible();
  await expect(page.locator("table thead th")).toHaveCount(3);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("axe reports no serious or critical violations on key pages", async ({ page }) => {
  for (const path of ["/fa", "/en/search", await firstOpportunityPath(page)]) {
    await page.goto(path);
    const violations = await runAxe(page);
    const serious = violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
    expect(serious, `${path}: ${JSON.stringify(violations)}`).toEqual([]);
  }
});
