// Shared helpers for scripts/setup.mjs and scripts/check.mjs.
// Node built-ins only, so these scripts run before `pnpm install`.

import { execFileSync, spawnSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")

export const FILES = {
  rootEnv: resolve(ROOT, ".env"),
  rootEnvExample: resolve(ROOT, ".env.example"),
  backendEnv: resolve(ROOT, "apps/backend/.env"),
  backendEnvTemplate: resolve(ROOT, "apps/backend/.env.template"),
  storefrontEnv: resolve(ROOT, "apps/storefront/.env.local"),
  storefrontEnvTemplate: resolve(ROOT, "apps/storefront/.env.template"),
}

export const BACKEND_DIR = resolve(ROOT, "apps/backend")
export const BACKEND_SECRETS = [
  "JWT_SECRET",
  "COOKIE_SECRET",
  "AUTH_MFA_ENCRYPTION_KEY",
]
export const PUBLISHABLE_KEY_VAR = "NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY"

export const rel = (file) => relative(ROOT, file)

// ---------- output ----------

const paint = (code) => (text) =>
  process.stdout.isTTY ? `\x1b[${code}m${text}\x1b[0m` : text

const green = paint(32)
const red = paint(31)
const yellow = paint(33)
const dim = paint(2)
const bold = paint(1)

export const log = {
  step: (text) => console.log(`\n${bold(text)}`),
  ok: (text) => console.log(`  ${green("[ok]")}     ${text}`),
  warn: (text) => console.log(`  ${yellow("[diqqət]")} ${text}`),
  fail: (text) => console.log(`  ${red("[xəta]")}   ${text}`),
  hint: (text) => console.log(`           ${dim(text)}`),
}

// ---------- processes ----------

/** Runs a command with inherited output. Throws if it exits non-zero. */
export function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32" && command === "pnpm",
    ...options,
  })
  if (result.status !== 0) {
    throw new Error(`"${command} ${args.join(" ")}" uÄŸursuz oldu`)
  }
}

/** Runs a command and returns trimmed stdout, or null if it fails. */
export function capture(command, args, options = {}) {
  try {
    if (process.platform === "win32" && command === "pnpm") {
      return execFileSync(
        "cmd.exe",
        ["/d", "/s", "/c", "pnpm " + args.join(" ")],
        {
          cwd: ROOT,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
          ...options,
        }
      ).trim()
    }

    return execFileSync(command, args, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      ...options,
    }).trim()
  } catch {
    return null
  }
}

// ---------- env files ----------

export function parseEnv(text) {
  const values = {}
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!match) {
      continue
    }
    values[match[1]] = match[2].replace(/^(["'])(.*)\1$/, "$2")
  }
  return values
}

export function readEnv(file) {
  return existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : {}
}

/** Sets KEY=value lines in place, appending keys that are missing. */
export function setEnvValues(file, values) {
  let text = existsSync(file) ? readFileSync(file, "utf8") : ""
  for (const [key, value] of Object.entries(values)) {
    const pattern = new RegExp(`^\\s*${key}\\s*=.*$`, "m")
    if (pattern.test(text)) {
      text = text.replace(pattern, `${key}=${value}`)
    } else {
      text = `${text.replace(/\n*$/, "\n")}${key}=${value}\n`
    }
  }
  writeFileSync(file, text)
}

/** Ports and credentials of the Docker Compose services (root .env with compose defaults). */
export function infraConfig() {
  const env = { ...readEnv(FILES.rootEnvExample), ...readEnv(FILES.rootEnv) }
  return {
    user: env.POSTGRES_USER || "medusa",
    password: env.POSTGRES_PASSWORD || "medusa",
    database: env.POSTGRES_DB || "medusa",
    postgresPort: env.POSTGRES_PORT || "5433",
    redisPort: env.REDIS_PORT || "6381",
  }
}

export function portOf(url) {
  try {
    return new URL(url).port || null
  } catch {
    return null
  }
}

// ---------- prerequisites ----------

const rootPackage = JSON.parse(
  readFileSync(resolve(ROOT, "package.json"), "utf8")
)

function compareVersions(a, b) {
  const pa = a.split(".").map(Number)
  const pb = b.split(".").map(Number)
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) {
      return (pa[i] || 0) - (pb[i] || 0)
    }
  }
  return 0
}

/**
 * Checks Node, pnpm and Docker. Returns true when nothing blocks local development.
 * `pnpm` is optional here: setup.mjs may be started with plain `node`.
 */
export function checkPrerequisites() {
  let ok = true

  const nodeMin = (rootPackage.engines?.node || "").replace(/^>=\s*/, "")
  const nodeVersion = process.versions.node
  if (nodeMin && compareVersions(nodeVersion, nodeMin) < 0) {
    log.fail(`Node ${nodeVersion}, tələb olunan: ${nodeMin}+`)
    log.hint("Node 24 LTS qurun (.nvmrc: `nvm use` və ya `fnm use`)")
    ok = false
  } else {
    log.ok(`Node ${nodeVersion}`)
  }

  const pnpmWanted = (rootPackage.packageManager || "").split("@")[1]
  const pnpmVersion = capture("pnpm", ["--version"])
  if (!pnpmVersion) {
    log.fail("pnpm tapılmadı")
    log.hint("`corepack enable` edin, sonra yenidən yoxlayın")
    ok = false
  } else if (pnpmWanted && pnpmVersion !== pnpmWanted) {
    log.warn(`pnpm ${pnpmVersion}, layihə ${pnpmWanted} gözləyir`)
    log.hint("`corepack enable` packageManager versiyasını avtomatik seçir")
  } else {
    log.ok(`pnpm ${pnpmVersion}`)
  }

  if (!capture("docker", ["--version"])) {
    log.fail("docker tapılmadı")
    log.hint("Docker Engine + Compose plugin qurun")
    ok = false
  } else if (!capture("docker", ["info", "--format", "{{.ServerVersion}}"])) {
    log.fail("Docker işləmir (daemon-a qoşulmaq olmur)")
    log.hint(
      "Docker-i işə salın; Linux-da istifadəçi `docker` qrupunda olmalıdır"
    )
    ok = false
  } else {
    log.ok("Docker işləyir")
  }

  return ok
}

// ---------- database ----------

/** Runs SQL in the Compose Postgres container. Returns trimmed output or null. */
export function psql(sql) {
  const { user, database } = infraConfig()
  return capture("docker", [
    "compose",
    "exec",
    "-T",
    "postgres",
    "psql",
    "-U",
    user,
    "-d",
    database,
    "-tAc",
    sql,
  ])
}

export function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`
}

export function findPublishableKey() {
  return psql(
    "select token from api_key where type = 'publishable' and revoked_at is null and deleted_at is null order by created_at limit 1"
  )
}
