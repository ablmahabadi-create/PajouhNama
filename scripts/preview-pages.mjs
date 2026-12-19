// Serves the static export in ./out like GitHub Pages does for a project site:
// http://127.0.0.1:3200/PajouhNama/... maps to out/... (prefix stripped).
// "/foo" resolves to /foo.html or /foo/index.html; unknown paths return out/404.html with status 404.
// Usage: npm run build:pages && node scripts/preview-pages.mjs
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";

const root = resolve(process.cwd(), "out");
const prefix = process.env.PAGES_BASE_PATH || "/PajouhNama";
const port = Number(process.env.PORT || 3200);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
};

if (!existsSync(root)) {
  console.error("out/ not found. Run `npm run build:pages` first.");
  process.exit(1);
}

function resolveFile(pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel === prefix || rel === `${prefix}/`) return "index.html";
  if (rel.startsWith(`${prefix}/`)) rel = rel.slice(prefix.length);
  const clean = rel.replace(/^\/+/, "");
  const candidates = [];
  if (!clean || clean.endsWith("/")) candidates.push(join(clean, "index.html"));
  else {
    candidates.push(clean, `${clean}.html`, join(clean, "index.html"));
  }
  for (const candidate of candidates) {
    const full = join(root, candidate);
    if (full.startsWith(root) && existsSync(full) && statSync(full).isFile()) return candidate;
  }
  return null;
}

createServer((req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${port}`);
  if (url.pathname === "/") {
    res.writeHead(302, { location: `${prefix}/` });
    res.end();
    return;
  }
  const file = resolveFile(url.pathname);
  if (!file) {
    res.writeHead(404, { "content-type": types[".html"] });
    res.end(readFileSync(join(root, "404.html")));
    return;
  }
  res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
  createReadStream(join(root, file)).pipe(res);
}).listen(port, "127.0.0.1", () => {
  console.log(`Static preview on http://127.0.0.1:${port}${prefix}/`);
});
