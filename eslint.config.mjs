import { FlatCompat } from "@eslint/eslintrc";
import { fileURLToPath } from "node:url";

const baseDirectory = fileURLToPath(new URL(".", import.meta.url));
const compat = new FlatCompat({ baseDirectory });

const config = [
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "dist/**",
      "public/**",
      "coverage/**",
      "test-results/**",
      "playwright-report/**",
      "*.tsbuildinfo",
      "next-env.d.ts",
      // Previous vanilla/offline generations are retained as reference, not part of the Next.js app.
      "legacy-offline/**",
      "src/legacy-pages/**",
      "src/core/**",
      "src/data/**",
      "src/locales/**",
      "src/ui/**",
      "src/main.js",
      "src/config.js",
      "src/services/*.js",
      "app.js",
      "atlas.js",
      "model.js",
      "vite.config.js",
      "scripts/pajouhnama-server.mjs",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    files: ["**/*.cjs", "scripts/**/*.mjs"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/no-var-requires": "off",
    },
  },
];

export default config;
