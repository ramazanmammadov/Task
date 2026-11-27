import { defineConfig } from "eslint/config"
import medusa from "@medusajs/eslint-plugin"
import type { Linter } from "eslint"

// The recommended preset reports some architecture rules (service mutations in
// routes, step ids, ...) as warnings. In this project they block the commit, so
// every rule the preset enables is raised to "error". No rule is turned off.
const toError = (entry: Linter.RuleEntry): Linter.RuleEntry => {
  if (entry === "warn" || entry === 1) {
    return "error"
  }
  if (Array.isArray(entry) && (entry[0] === "warn" || entry[0] === 1)) {
    return ["error", ...entry.slice(1)] as Linter.RuleEntry
  }
  return entry
}

export default defineConfig(
  medusa.configs.recommended.map((config) =>
    config.rules
      ? {
          ...config,
          rules: Object.fromEntries(
            Object.entries(config.rules).map(([name, entry]) => [
              name,
              toError(entry as Linter.RuleEntry),
            ])
          ),
        }
      : config
  )
)
