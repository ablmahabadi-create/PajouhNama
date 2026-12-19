// Resolves a Chromium binary for Playwright without downloading anything.
// 1. Uses $BROWSER when provided.
// 2. Uses Playwright's own browser registry when it is already installed (CI).
// 3. Otherwise uses the npm-distributed @sparticuz/chromium binary (registry.npmjs.org).
// 4. Otherwise falls back to Playwright's default resolution.
import { existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const infoPath = join(tmpdir(), "pajouhnama-browser.json");

async function main() {
  if (process.env.BROWSER) {
    writeFileSync(infoPath, JSON.stringify({ executablePath: process.env.BROWSER, ldLibraryPath: "" }));
    console.log(`Using BROWSER=${process.env.BROWSER}`);
    return;
  }
  try {
    const { chromium } = require("playwright-core");
    const bundled = chromium.executablePath();
    if (existsSync(bundled)) {
      writeFileSync(infoPath, JSON.stringify({ executablePath: bundled, ldLibraryPath: "" }));
      console.log(`Using Playwright browser at ${bundled}`);
      return;
    }
  } catch {
    // Fall through to the packaged binary.
  }
  try {
    const { default: Sparticuz, inflate } = await import("@sparticuz/chromium");
    const al2023 = join(process.cwd(), "node_modules/@sparticuz/chromium/bin/al2023.tar.br");
    if (existsSync(al2023)) await inflate(al2023);
    const executablePath = await Sparticuz.executablePath();
    writeFileSync(
      infoPath,
      JSON.stringify({ executablePath, ldLibraryPath: join(tmpdir(), "al2023", "lib") }),
    );
    console.log(`Using @sparticuz/chromium at ${executablePath}`);
  } catch (error) {
    writeFileSync(infoPath, JSON.stringify({ executablePath: "", ldLibraryPath: "" }));
    console.log(`No packaged Chromium available (${error.message}); Playwright registry will be used.`);
  }
}

await main();
