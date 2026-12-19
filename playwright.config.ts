import { existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

interface BrowserInfo {
  executablePath: string;
  ldLibraryPath: string;
}

const infoPath = join(tmpdir(), "pajouhnama-browser.json");
let launchOptions: Record<string, unknown> = {};
if (existsSync(infoPath)) {
  const info = JSON.parse(readFileSync(infoPath, "utf8")) as BrowserInfo;
  if (info.executablePath) {
    launchOptions = {
      executablePath: info.executablePath,
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
      env: { ...process.env, LD_LIBRARY_PATH: info.ldLibraryPath || process.env.LD_LIBRARY_PATH },
    };
  }
}

const baseURL = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL,
    headless: true,
    launchOptions,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "./node_modules/.bin/next dev --hostname 127.0.0.1 --port 3000",
    url: `${baseURL}/fa`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
