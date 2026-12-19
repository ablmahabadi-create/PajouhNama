import { expect, test, type Page } from "@playwright/test";

// Browser checks for the remaining acceptance scenarios TEST-51 to TEST-58 and TEST-68.

const PUBLIC_PATHS = [
  "",
  "/search",
  "/opportunities",
  "/needs",
  "/programs",
  "/organizations",
  "/countries",
  "/disciplines",
  "/compare",
  "/submit",
  "/suggest-link",
  "/sources",
  "/coverage",
  "/methodology",
  "/report",
  "/correction",
  "/about",
  "/contact",
  "/help",
  "/faq",
  "/privacy",
  "/terms",
  "/accessibility",
];

const APP_PATHS = [
  "/workspace",
  "/saved",
  "/planner",
  "/calendar",
  "/folders",
  "/watchlist",
  "/saved-searches",
  "/notifications",
  "/history",
  "/profile",
  "/settings",
];

async function discoverDetailRoutes(page: Page): Promise<string[]> {
  const routes: string[] = [];
  const collect = async (listPath: string, selector: string) => {
    await page.goto(listPath);
    const href = await page.locator(selector).first().getAttribute("href");
    // Static export links include the base path; keep only the app path.
    if (href) routes.push(href.replace(/^\/PajouhNama(?=\/)/, ""));
  };
  await collect("/en/opportunities", ".opportunity-card h3 a");
  await collect("/en/needs", ".opportunity-card h3 a");
  await collect("/en/organizations", ".catalog-card h2 a");
  await collect("/en/programs", ".catalog-card h2 a");
  await collect("/en/countries", ".catalog-card h2 a");
  await collect("/en/disciplines", ".catalog-card h2 a");
  return routes;
}

async function collectRoutes(page: Page): Promise<string[]> {
  const detailRoutes = await discoverDetailRoutes(page);
  const routes: string[] = [];
  for (const locale of ["fa", "en"]) {
    for (const path of [...PUBLIC_PATHS, ...APP_PATHS]) routes.push(`/${locale}${path}`);
    for (const detail of detailRoutes) routes.push(detail.replace("/en/", `/${locale}/`));
  }
  return routes;
}

async function tabTo(page: Page, predicate: string, maxTabs = 200): Promise<boolean> {
  for (let index = 0; index < maxTabs; index += 1) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(predicate)) return true;
  }
  return false;
}

test("keyboard-only search, filter and detail use (TEST-51)", async ({ page }) => {
  await page.goto("/en/search");
  await expect(page.locator(".results-count")).toBeVisible();
  expect(await tabTo(page, "document.activeElement?.id === 'search-query'")).toBe(true);
  await page.keyboard.type("energy");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en\/search\?.*q=energy/);
  await expect(page.locator(".results-count")).toBeVisible();
  const totalBefore = await page.locator(".opportunity-card").count();
  expect(totalBefore).toBeGreaterThan(0);

  expect(await tabTo(page, "document.activeElement?.id === 'collection'", 60)).toBe(true);
  expect(await tabTo(page, "document.activeElement?.matches('input[name=\"country\"]')", 20)).toBe(true);
  const countryCode = await page.evaluate(() => (document.activeElement as HTMLInputElement).value);
  expect(countryCode.length).toBeGreaterThan(0);
  await page.keyboard.press("Space");
  expect(await page.evaluate(() => (document.activeElement as HTMLInputElement).checked)).toBe(true);
  expect(
    await tabTo(page, "document.activeElement?.matches('.filter-actions button[type=\"submit\"]')", 240),
  ).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`country=${encodeURIComponent(countryCode)}`));
  await expect(page.locator(".results-count")).toBeVisible();
  const totalAfter = await page.locator(".opportunity-card").count();
  expect(totalAfter).toBeLessThanOrEqual(totalBefore);

  expect(await tabTo(page, "document.activeElement?.matches('.opportunity-card h3 a')", 220)).toBe(true);
  const detailHref = await page.evaluate(() => document.activeElement?.getAttribute("href") || "");
  expect(detailHref).toMatch(/\/(opportunities|need)\//);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(detailHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  await expect(page.locator(".detail-actions")).toBeVisible();
});

test("dialogs and menus manage focus correctly (TEST-52)", async ({ page }) => {
  await page.goto("/en/planner");
  const input = page.locator(".date-input-row input").first();
  const openButton = page.locator(".date-open-button").first();
  await input.focus();
  await page.keyboard.press("ArrowDown");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(openButton).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(input).toBeFocused();
  await expect(openButton).toHaveAttribute("aria-expanded", "false");

  await openButton.click();
  await expect(dialog).toBeVisible();
  await page.locator("h2").first().click();
  await expect(dialog).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  const menuButton = page.locator(".menu-button");
  await menuButton.click();
  await expect(page.locator("#mobile-navigation")).toBeVisible();
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobile-navigation")).toHaveCount(0);
  await expect(menuButton).toHaveAttribute("aria-expanded", "false");
  await expect(menuButton).toBeFocused();
});

// Drives a theme control until the hydrated app honors the change. Interactions
// that happen before React hydration are silently lost on static pages, so the
// step retries (with a reload) until html[data-theme] matches the target.
async function setThemeViaUi(
  page: Page,
  control: () => Promise<void>,
  expected: "dark" | "light",
): Promise<void> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    await control();
    try {
      await page.waitForFunction(
        (target) => document.documentElement.getAttribute("data-theme") === target,
        expected,
        { timeout: 5_000 },
      );
      return;
    } catch {
      await page.reload();
      await page.waitForLoadState("domcontentloaded");
    }
  }
  expect(await page.getAttribute("html", "data-theme"), "theme control").toBe(expected);
}

test("light and dark themes apply on every page (TEST-53)", async ({ page }) => {
  test.setTimeout(480_000);
  const routes = await collectRoutes(page);
  const readTheme = async (expected: "dark" | "light") => {
    const map = new Map<string, string>();
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBeLessThan(400);
      // The pre-paint inline script in the root layout applies the persisted
      // theme before the first paint, so this resolves without waiting for
      // hydration and the snapshot measures the painted page.
      await page.waitForFunction(
        (target) => document.documentElement.getAttribute("data-theme") === target,
        expected,
      );
      const snapshot = await page.evaluate(() => {
        const style = (element: Element | null) => (element ? getComputedStyle(element) : null);
        const html = style(document.documentElement);
        const body = style(document.body);
        const heading = style(document.querySelector("h1"));
        return [html?.backgroundColor, body?.backgroundColor, heading?.color].join("|");
      });
      map.set(route, snapshot);
    }
    return map;
  };

  await setThemeViaUi(
    page,
    async () => {
      await page.goto("/en/settings");
      await page.locator("#theme-setting").selectOption("dark");
    },
    "dark",
  );
  const dark = await readTheme("dark");

  await setThemeViaUi(
    page,
    async () => {
      await page.goto("/en/search");
      await page.locator(".icon-button[aria-label='Light theme']").click();
    },
    "light",
  );
  const light = await readTheme("light");

  for (const route of routes) {
    expect(light.get(route), route).not.toEqual(dark.get(route));
  }
});

test("all pages render in Persian and English (TEST-54)", async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`${page.url()}: ${error.message}`));
  const routes = await collectRoutes(page);
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBeLessThan(400);
    const locale = route.startsWith("/fa") ? "fa" : "en";
    await expect(page.locator("html"), route).toHaveAttribute("lang", locale);
    await expect(page.locator("html"), route).toHaveAttribute("dir", locale === "fa" ? "rtl" : "ltr");
    await expect(page.locator("h1").first(), route).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("no horizontal overflow at 320px on every page (TEST-55)", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 320, height: 700 });
  const routes = await collectRoutes(page);
  const overflow: string[] = [];
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBeLessThan(400);
    const diff = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (diff > 0) overflow.push(`${route}: ${diff}px`);
  }
  expect(overflow).toEqual([]);
});

test("direct URLs, refresh, Back and Forward keep state (TEST-56)", async ({ page }) => {
  await page.goto("/en/search?q=energy&sort=deadline");
  const cards = page.locator(".opportunity-card h3 a");
  await expect(cards).toHaveCount(12);
  await page.reload();
  await expect(page.locator("#search-query")).toHaveValue("energy");
  await expect(page.locator(".sort-select")).toHaveValue("deadline");
  await expect(cards).toHaveCount(12);

  const searchHrefs = await cards.evaluateAll((anchors) =>
    anchors.slice(0, 2).map((anchor) => anchor.getAttribute("href") || ""),
  );
  const ids = searchHrefs.map((href) => {
    const parts = href.split("/").filter(Boolean);
    return parts[parts.indexOf("opportunities") + 1] || parts[parts.indexOf("need") + 1] || "";
  });
  expect(ids.every(Boolean)).toBe(true);

  const firstHref = searchHrefs[0];
  await cards.first().click();
  await expect(page).toHaveURL(new RegExp(`${firstHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`));
  await expect(page.locator(".detail-actions").first()).toBeVisible();
  await page.reload();
  await expect(page.locator(".detail-actions").first()).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/search\?q=energy&sort=deadline/);
  await expect(page.locator("#search-query")).toHaveValue("energy");
  await expect(cards).toHaveCount(12);
  await page.goForward();
  await expect(page).toHaveURL(new RegExp(firstHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  await expect(page.locator(".detail-actions")).toBeVisible();

  await page.goto(`/en/compare?id=${ids.join("&id=")}`);
  await expect(page.locator("table thead th")).toHaveCount(3);
  await page.reload();
  await expect(page.locator("table thead th")).toHaveCount(3);
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(firstHref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  await page.goForward();
  await expect(page.locator("table thead th")).toHaveCount(3);

  await page.goto("/en/folders");
  await page.getByLabel("Folder name").fill("Trip");
  await page.getByRole("button", { name: "Create folder" }).click();
  await expect(page.getByRole("link", { name: "Trip" })).toBeVisible();
  await page.getByRole("link", { name: "Trip" }).click();
  await expect(page).toHaveURL(/\/en\/folders\?folder=folder-/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Trip" })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/folders$/);
  await expect(page.getByRole("link", { name: "Trip" })).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL(/\/en\/folders\?folder=folder-/);
  await expect(page.getByRole("heading", { name: "Trip" })).toBeVisible();

  await page.goto(`/en/planner?opportunity=${ids[0]}`);
  await expect(page.locator("#task-opportunity")).toHaveValue(ids[0]);
  await page.reload();
  await expect(page.locator("#task-opportunity")).toHaveValue(ids[0]);
});

test("empty, error, incomplete and source-down states are visible (TEST-57)", async ({ page }) => {
  await page.goto("/en/search?q=zzzzzzzz");
  await expect(page.getByText("No results found")).toBeVisible();

  await page.goto("/en/search?dueFrom=2025-04-01&dueTo=2025-03-01");
  await expect(page.locator(".field-error[role='alert']")).toContainText("reversed");

  const missing = await page.goto("/en/no-such-route-xyz");
  expect(missing?.status()).toBe(404);
  await expect(page.locator("body")).toContainText(/not found|404/i);

  await page.goto("/en/search?collection=rolling");
  const rollingHref = await page.locator(".opportunity-card h3 a").first().getAttribute("href");
  expect(rollingHref).toBeTruthy();
  await page.goto(rollingHref!);
  await expect(page.locator(".detail-hero .status-badge").first()).toHaveText("Rolling");
  await expect(page.getByText("Deadline not stated").first()).toBeVisible();

  await page.goto("/en/search?q=unavailable");
  const unavailableLink = page.locator(".opportunity-card h3 a", { hasText: /unavailable source/i }).first();
  await expect(unavailableLink).toBeVisible();
  await unavailableLink.click();
  const notice = page.locator(".source-notice");
  await expect(notice).toHaveAttribute("data-source-status", "unavailable");
  await expect(notice).toContainText("does not mean the call is cancelled");
  await expect(page.locator(".detail-hero .status-badge").first()).not.toHaveText("Cancelled");
  expect((await page.request.get(page.url())).status()).toBe(200);

  await page.goto("/en/search?q=broken");
  const brokenLink = page.locator(".opportunity-card h3 a", { hasText: /broken link/i }).first();
  await expect(brokenLink).toBeVisible();
  await brokenLink.click();
  const brokenNotice = page.locator(".source-notice");
  await expect(brokenNotice).toHaveAttribute("data-source-status", "broken_link");
  await expect(brokenNotice).toContainText("does not mean the call is cancelled");
  await expect(page.locator(".detail-hero .status-badge").first()).not.toHaveText("Cancelled");
  expect((await page.request.get(page.url())).status()).toBe(200);
});

test("visible buttons on key pages respond without errors (TEST-58)", async ({ page }) => {
  test.setTimeout(540_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`${page.url()}: ${error.message}`));
  page.on(
    "console",
    (message) => {
      if (message.type() === "error") errors.push(`${page.url()}: console ${message.text()}`);
    },
  );
  page.on("dialog", (dialog) => dialog.accept(dialog.type() === "prompt" ? "Test" : undefined));

  const details = await discoverDetailRoutes(page);
  const opportunity = details[0];
  const organization = details[2];
  const seeds = [
    "/en/search?q=energy",
    opportunity,
    organization,
    "/en/planner",
    "/en/folders",
    "/en/saved-searches",
    "/en/settings",
    "/en/contact",
    "/en/report",
    "/fa/search?q=energy",
    opportunity.replace("/en/", "/fa/"),
    "/fa/settings",
  ];
  const buttonSelector = "main button:not([disabled]), header button:not([disabled]), footer button:not([disabled])";
  const failures: string[] = [];
  let clicked = 0;

  // Search-style pages render their result buttons client-side after mount, so
  // a count taken right after load misses them. Wait until the button count is
  // stable across two polls before measuring or clicking.
  const stableButtonCount = async (): Promise<number> => {
    const buttons = page.locator(buttonSelector);
    let previous = await buttons.count();
    for (let poll = 0; poll < 20; poll += 1) {
      const current = await buttons.count();
      if (current > 0 && current === previous) return current;
      previous = current;
      await page.waitForTimeout(250);
    }
    return previous;
  };

  for (const seed of seeds) {
    const response = await page.goto(seed);
    if (!response || response.status() >= 400) {
      failures.push(`seed ${seed} -> ${response?.status()}`);
      continue;
    }
    const count = await stableButtonCount();
    for (let index = 0; index < count; index += 1) {
      const reload = await page.goto(seed);
      if (!reload || reload.status() >= 400) continue;
      await stableButtonCount();
      const buttons = page.locator(buttonSelector);
      if ((await buttons.count()) <= index) continue;
      const button = buttons.nth(index);
      if (!(await button.isVisible())) continue;
      const labelText = ((await button.getAttribute("aria-label")) || (await button.textContent()) || "")
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 60);
      try {
        await button.click({ timeout: 5000 });
        await page.waitForLoadState("domcontentloaded", { timeout: 10000 }).catch(() => {});
        await page.waitForTimeout(100);
        clicked += 1;
      } catch (error) {
        failures.push(`${seed} #${index} "${labelText}": ${(error as Error).message.split("\n")[0]}`);
      }
    }
  }

  expect(clicked).toBeGreaterThan(50);
  expect(failures).toEqual([]);
  expect(errors).toEqual([]);
});

test("interaction parity, rapid clicks, persistence and focus restoration (TEST-68)", async ({ page }) => {
  const idsFor = async (locale: string) => {
    await page.goto(`/${locale}/search?q=energy&sort=deadline`);
    return page.locator(".opportunity-card h3 a").evaluateAll((anchors) =>
      anchors.slice(0, 5).map((anchor) => {
        const parts = (anchor.getAttribute("href") || "").split("/").filter(Boolean);
        return parts[parts.indexOf("opportunities") + 1] || parts[parts.indexOf("need") + 1] || "";
      }),
    );
  };
  const enIds = await idsFor("en");
  const faIds = await idsFor("fa");
  expect(enIds.length).toBeGreaterThan(0);
  expect(faIds).toEqual(enIds);

  await page.goto("/en/opportunities");
  const hrefs = await page
    .locator(".opportunity-card h3 a")
    .evaluateAll((anchors) => anchors.slice(0, 4).map((anchor) => anchor.getAttribute("href") || ""));
  expect(hrefs).toHaveLength(4);
  for (const [index, href] of hrefs.entries()) {
    await page.goto(href);
    const button = page.locator(".detail-actions").getByRole("button", { name: "Compare", exact: true });
    if (index < 3) {
      await button.click();
      await expect(page.locator(".detail-actions").getByRole("button", { name: "Remove from compare", exact: true })).toBeVisible();
    } else {
      await expect(button).toBeDisabled();
    }
  }
  const compareState = await page.evaluate(
    () => JSON.parse(window.localStorage.getItem("pn2:state") || "{}").personal?.compare || [],
  );
  expect(compareState).toHaveLength(3);
  await page.goto("/en/compare");
  await expect(page.locator("table thead th")).toHaveCount(4);
  await page.reload();
  await expect(page.locator("table thead th")).toHaveCount(4);

  await page.goto(hrefs[0]);
  const saveButton = page.locator(".detail-actions button").first();
  await saveButton.dblclick();
  await page.waitForTimeout(300);
  const savedState = await page.evaluate(
    () => JSON.parse(window.localStorage.getItem("pn2:state") || "{}").personal?.saved || {},
  );
  const storedIds = Object.entries(savedState)
    .filter(([, value]) => (value as { isSaved?: boolean }).isSaved !== false)
    .map(([key]) => key);
  expect(new Set(storedIds).size).toBe(storedIds.length);
  const pressed = await saveButton.getAttribute("aria-pressed");
  expect(pressed === "true").toBe(storedIds.length > 0);
  await page.reload();
  await expect(saveButton).toHaveAttribute("aria-pressed", pressed || "false");

  await page.goto("/en/planner");
  const dateInput = page.locator(".date-input-row input").first();
  await dateInput.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dateInput).toBeFocused();

  await page.goto("/en/folders");
  await page.getByLabel("Folder name").fill("Persistent");
  await page.getByRole("button", { name: "Create folder" }).click();
  await page.reload();
  await expect(page.getByRole("link", { name: "Persistent" })).toBeVisible();
  await page.getByLabel("Folder name").fill("   ");
  await page.getByRole("button", { name: "Create folder" }).click();
  await expect(page.locator(".field-error[role='alert']")).toBeVisible();
});
