/**
 * Shared ESLint base config generator (flat config, ESLint 9).
 * Dependency rule (CONVENTIONS.md §1): only apps/server may import @prepmaster/db.
 */
import js from "@eslint/js";
import tseslint from "typescript-eslint";

/**
 * @param {{ allowDbImport?: boolean }} [options]
 */
export function createBaseConfig(options = {}) {
  const { allowDbImport = false } = options;

  const restrictedRules = allowDbImport
    ? {}
    : {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: ["@prepmaster/db", "@prepmaster/db/*", "**/packages/db/**"],
                message:
                  "CONVENTIONS.md §1: only apps/server may import @prepmaster/db.",
              },
            ],
          },
        ],
      };

  return tseslint.config(
    {
      ignores: ["**/dist/**", "**/dist-electron/**", "**/node_modules/**", "**/*.cjs"],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
      rules: {
        "@typescript-eslint/no-explicit-any": "warn",
        "@typescript-eslint/no-unused-vars": [
          "error",
          { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
        ],
        ...restrictedRules,
      },
    },
  );
}

export default createBaseConfig();
