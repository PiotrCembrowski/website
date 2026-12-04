import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import jsxA11y from "eslint-plugin-jsx-a11y";

// eslint-config-next already registers the `jsx-a11y` plugin (with a handful
// of rules). Registering it again is an error, so only the full recommended
// rule set is layered on top here, reusing that registration.
const a11yRecommended = jsxA11y.flatConfigs.recommended.rules;

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{ts,tsx,js,jsx,mjs}"],
    rules: {
      ...a11yRecommended,
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": "error",
      // role="list" on <ul>/<ol> is deliberate: Safari drops list semantics
      // when list-style is none (Tailwind's preflight default).
      "jsx-a11y/no-redundant-roles": ["error", { nav: ["navigation"], ul: ["list"], ol: ["list"] }],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "node_modules/**",
    // Third-party / separately built game bundles.
    "public/play/**",
  ]),
]);
