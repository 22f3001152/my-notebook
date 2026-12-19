import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "node_modules/**",
    "public/content/**",
    "design/**",
    ".agents/**",
    ".specify/**",
    ".test-build/**",
    "playwright-report/**",
    "test-results/**",
  ]),
  { rules: { "@typescript-eslint/no-explicit-any": "error" } },
]);
