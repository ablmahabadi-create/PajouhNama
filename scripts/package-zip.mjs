// Builds PajouhNama-Frontend-v3.zip from the working tree.
// Excludes dependencies, caches, secrets, Git metadata and old build output.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";

const root = process.cwd();
const output = join(root, "PajouhNama-Frontend-v3.zip");
const staging = join(tmpdir(), `pajouhnama-zip-${process.pid}`, "PajouhNama");

const INCLUDE = [
  "src",
  "public",
  "tests",
  "scripts",
  "docs",
  "screenshots",
  "legacy-offline",
  ".github",
  ".vscode",
  "package.json",
  "package-lock.json",
  "next.config.ts",
  "tsconfig.json",
  "next-env.d.ts",
  "vitest.config.ts",
  "playwright.config.ts",
  "eslint.config.mjs",
  ".env.example",
  ".gitignore",
  "README.md",
  "README-fa.md",
  "README-en.md",
  "FEATURE-AUDIT.md",
  "REQUIREMENTS-MATRIX.md",
  "BUG-AUDIT.md",
  "ARCHITECTURE.md",
  "ROUTE-MAP.md",
  "DATE-AUDIT.md",
  "SEO-MATRIX.md",
  "SEO-REPORT.md",
  "PERFORMANCE-REPORT.md",
  "DATA-DICTIONARY.md",
  "DESIGN-SYSTEM.md",
  "SITEMAP.md",
  "USER-FLOWS.md",
  "STATUS-GLOSSARY.md",
  "MOCK-DATA.md",
  "FUTURE-API-CONTRACTS.md",
  "DEFERRED-FEATURES.md",
  "TEST-REPORT.md",
  "ACCESSIBILITY-REPORT.md",
  "KNOWN-LIMITATIONS.md",
  "CHANGELOG.md",
  "PROJECT-STATUS.md",
  "smoke.cjs",
];

const EXCLUDE_DIRS = new Set(["node_modules", ".next", ".git", "dist", "test-results", "playwright-report", "coverage"]);
const EXCLUDE_FILES = new Set([".env", ".env.local", ".env.production", "tsconfig.tsbuildinfo", "build.log"]);

function allowed(absolutePath) {
  const rel = relative(root, absolutePath);
  const parts = rel.split(/[\\/]/);
  // Exclude generated output at the repository root, not same-named app routes
  // such as src/app/[locale]/coverage.
  if (EXCLUDE_DIRS.has(parts[0])) return false;
  if (parts.includes("node_modules") || parts.includes(".git") || parts.includes(".next")) return false;
  if (parts[0] === "legacy-offline" && parts[1] === "dist") return false;
  if (EXCLUDE_FILES.has(parts.at(-1))) return false;
  if (parts.some((part) => part.startsWith(".env"))) return false;
  if (rel.endsWith(".zip") || rel.endsWith(".tsbuildinfo")) return false;
  return true;
}

function copyTree(absolutePath, destination = relative(root, absolutePath)) {
  if (!existsSync(absolutePath) || !allowed(absolutePath)) return;
  const target = join(staging, destination);
  mkdirSync(dirname(target), { recursive: true });
  cpSync(absolutePath, target, { recursive: true, dereference: false, filter: (source) => allowed(source) });
}

rmSync(staging, { recursive: true, force: true });
mkdirSync(staging, { recursive: true });
for (const entry of INCLUDE) copyTree(join(root, entry));

// Keep the old offline source available inside the reference folder as well.
// The active `src` and `public` trees above remain the Next.js source of truth.
const LEGACY_REFERENCE = [
  ["index.html", "legacy-offline/index.html"],
  ["app.js", "legacy-offline/app.js"],
  ["atlas.js", "legacy-offline/atlas.js"],
  ["model.js", "legacy-offline/model.js"],
  ["vite.config.js", "legacy-offline/vite.config.js"],
  ["src/main.js", "legacy-offline/src/main.js"],
  ["src/config.js", "legacy-offline/src/config.js"],
  ["src/core", "legacy-offline/src/core"],
  ["src/data", "legacy-offline/src/data"],
  ["src/locales", "legacy-offline/src/locales"],
  ["src/services", "legacy-offline/src/services"],
  ["src/ui", "legacy-offline/src/ui"],
  ["src/legacy-pages", "legacy-offline/src/legacy-pages"],
  ["public", "legacy-offline/public"],
];
for (const [source, destination] of LEGACY_REFERENCE) copyTree(join(root, source), destination);

const requiredArchiveFiles = [
  "src/app/[locale]/coverage/page.tsx",
  "README-en.md",
  "legacy-offline/index.html",
  "screenshots/home-fa-desktop.png",
];
for (const file of requiredArchiveFiles) {
  if (!existsSync(join(staging, file))) throw new Error(`Required archive file is missing: ${file}`);
}

if (existsSync(output)) rmSync(output);
execFileSync("zip", ["-q", "-r", output, "PajouhNama"], { cwd: join(tmpdir(), `pajouhnama-zip-${process.pid}`), stdio: "inherit" });
execFileSync("unzip", ["-t", output], { stdio: "inherit" });
console.log(`Created ${output}`);
