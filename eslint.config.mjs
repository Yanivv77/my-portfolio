import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Disable ESLint rules that conflict with Prettier formatting.
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // Production builds for local design QA (NEXT_DIST_DIR=.next-qa, gitignored).
    ".next-qa/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Installed tooling / non-source (gitignored), not part of the app:
    ".claude/**",
    ".agents/**",
    ".planning/**",
    ".github/**",
    // E2E specs are type-checked & run by Playwright, not the app toolchain.
    "tests/**",
  ]),
]);

export default eslintConfig;
