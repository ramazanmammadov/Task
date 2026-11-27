import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

const RELATIVE_PARENT = {
  group: ["../../*"],
  message:
    "Use the @lib/* and @modules/* aliases instead of deep relative imports.",
}

const HEX_IN_CLASS = "/\\[#[0-9a-fA-F]{3,8}\\]/"
const NO_HEX_IN_CLASSES = [
  {
    selector: `Literal[value=${HEX_IN_CLASS}]`,
    message:
      "Arbitrary hex colors are not allowed. Use a token from tailwind.config.js (brand-*, grey-*, ui-*).",
  },
  {
    selector: `TemplateElement[value.raw=${HEX_IN_CLASS}]`,
    message:
      "Arbitrary hex colors are not allowed. Use a token from tailwind.config.js (brand-*, grey-*, ui-*).",
  },
]

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
  // Project conventions (docs/conventions/storefront.md). Errors, not warnings:
  // a pattern that is only suggested drifts as the team grows.
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [RELATIVE_PARENT] }],
      "no-restricted-syntax": ["error", ...NO_HEX_IN_CLASSES],
    },
  },
  {
    files: ["src/modules/**/*.{ts,tsx}", "src/app/**/{page,layout}.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@lib/config",
              message:
                "UI code does not call the Medusa SDK. Add a function to src/lib/data/<resource>.ts and import that.",
            },
          ],
          patterns: [RELATIVE_PARENT],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "*.config.js",
    "check-env-variables.js",
    "next-sitemap.js",
  ]),
])
