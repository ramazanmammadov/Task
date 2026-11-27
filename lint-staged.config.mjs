// Pre-commit checks on staged files only (.husky/pre-commit).
// ESLint fixes what it can and blocks the commit on errors; Prettier then formats.
// Tasks run one after another (--concurrent false), so ESLint and Prettier never
// write the same file at the same time.

const quote = (files) => files.map((file) => JSON.stringify(file)).join(" ")

const eslintIn = (dir) => (files) =>
  `pnpm --dir ${dir} exec eslint --fix --no-warn-ignored ${quote(files)}`

export default {
  "apps/backend/**/*.{ts,tsx,js}": eslintIn("apps/backend"),
  "apps/storefront/**/*.{ts,tsx,js,mjs}": eslintIn("apps/storefront"),
  "*.{ts,tsx,js,mjs,cjs,json,css,yml,yaml}":
    "prettier --write --ignore-unknown",
}
