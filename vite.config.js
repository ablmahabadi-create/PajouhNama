import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
// Classic IIFE bundle also works from file:// without a local server.
export default defineConfig({
  base: "./",
  publicDir: "public",
  build: {
    target: "es2022",
    lib: {
      entry: "src/main.js",
      name: "PajouhNamaApp",
      formats: ["iife"],
      fileName: () => "app.js",
    },
  },
  plugins: [
    {
      name: "offline-html",
      apply: "build",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "index.html",
          source: readFileSync("index.html", "utf8").replace('type="module" src="src/main.js"', 'src="app.js"'),
        });
      },
    },
  ],
});
