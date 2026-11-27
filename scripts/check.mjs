#!/usr/bin/env node
// Local environment check: `pnpm dev:check`. Read-only; changes nothing.
// Each failure prints a hint; `pnpm dev:setup` fixes most of them.

import { existsSync } from "node:fs"
import { resolve } from "node:path"
import {
  BACKEND_SECRETS,
  FILES,
  PUBLISHABLE_KEY_VAR,
  ROOT,
  capture,
  checkPrerequisites,
  findPublishableKey,
  infraConfig,
  log,
  portOf,
  psql,
  readEnv,
  rel,
} from "./lib.mjs"

let failures = 0
const fail = (text, hint) => {
  failures++
  log.fail(text)
  if (hint) {
    log.hint(hint)
  }
}

function checkInstall() {
  const dirs = [
    "node_modules",
    "apps/backend/node_modules",
    "apps/storefront/node_modules",
  ]
  const missing = dirs.filter((dir) => !existsSync(resolve(ROOT, dir)))
  if (missing.length) {
    fail(`Asılılıqlar qurulmayıb: ${missing.join(", ")}`, "pnpm install")
  } else {
    log.ok("Asılılıqlar qurulub")
  }
}

function checkEnvFiles() {
  const infra = infraConfig()
  const failuresBefore = failures

  for (const file of [FILES.rootEnv, FILES.backendEnv, FILES.storefrontEnv]) {
    if (!existsSync(file)) {
      fail(`${rel(file)} yoxdur`, "pnpm dev:setup")
    }
  }

  if (existsSync(FILES.backendEnv)) {
    const env = readEnv(FILES.backendEnv)
    const empty = BACKEND_SECRETS.filter((key) => !env[key])
    if (empty.length) {
      fail(
        `${rel(FILES.backendEnv)}: boş secret-lər: ${empty.join(", ")}`,
        "pnpm dev:setup"
      )
    }
    if (portOf(env.DATABASE_URL) !== infra.postgresPort) {
      fail(
        `DATABASE_URL portu (${portOf(env.DATABASE_URL)}) POSTGRES_PORT (${infra.postgresPort}) ilə uyğun deyil`,
        `${rel(FILES.backendEnv)} və ya kök .env-i düzəldin`
      )
    }
    if (portOf(env.REDIS_URL) !== infra.redisPort) {
      fail(
        `REDIS_URL portu (${portOf(env.REDIS_URL)}) REDIS_PORT (${infra.redisPort}) ilə uyğun deyil`,
        `${rel(FILES.backendEnv)} və ya kök .env-i düzəldin`
      )
    }
  }

  if (failures === failuresBefore) {
    log.ok("Mühit faylları qaydasındadır")
  }
}

function checkContainers() {
  const output = capture("docker", [
    "compose",
    "ps",
    "--all",
    "--format",
    "json",
  ])
  if (output === null) {
    fail("docker compose ps işləmədi")
    return false
  }

  // Compose prints one JSON object per line (older versions: one JSON array).
  const rows = output.startsWith("[")
    ? JSON.parse(output)
    : output
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line))

  let healthy = true
  for (const service of ["postgres", "redis"]) {
    const row = rows.find((r) => r.Service === service)
    if (!row) {
      fail(`${service} konteyneri yoxdur`, "pnpm infra:up")
      healthy = false
    } else if (row.State !== "running") {
      fail(`${service} konteyneri işləmir (${row.State})`, "pnpm infra:up")
      healthy = false
    } else if (row.Health && row.Health !== "healthy") {
      fail(
        `${service} hələ hazır deyil (${row.Health})`,
        "Bir neçə saniyə gözləyin: docker compose logs " + service
      )
      healthy = false
    } else {
      log.ok(`${service} işləyir`)
    }
  }
  return healthy
}

function checkDatabase() {
  const migrated = psql("select to_regclass('public.api_key') is not null")
  if (migrated !== "t") {
    fail("Medusa cədvəlləri yoxdur (migration işləməyib)", "pnpm dev:setup")
    return
  }
  log.ok("Migration-lar işləyib")

  const admins = psql(`select count(*) from "user" where deleted_at is null`)
  if (Number(admins) > 0) {
    log.ok(`Admin istifadəçi sayı: ${admins}`)
  } else {
    fail("Admin istifadəçi yoxdur", "pnpm dev:setup")
  }

  const products = psql("select count(*) from product where deleted_at is null")
  log.ok(`Məhsul sayı: ${products}`)

  const storefrontKey = readEnv(FILES.storefrontEnv)[PUBLISHABLE_KEY_VAR]
  if (!storefrontKey) {
    fail(`${PUBLISHABLE_KEY_VAR} boşdur`, "pnpm dev:setup")
    return
  }
  const valid = psql(
    `select count(*) from api_key where token = '${storefrontKey.replace(/'/g, "''")}' and type = 'publishable' and revoked_at is null and deleted_at is null`
  )
  if (Number(valid) > 0) {
    log.ok("Storefront-un publishable key-i bazada aktivdir")
  } else {
    fail(
      "Storefront-un publishable key-i bazada yoxdur və ya ləğv edilib",
      `${rel(FILES.storefrontEnv)}-dən ${PUBLISHABLE_KEY_VAR} dəyərini silib pnpm dev:setup edin`
    )
    if (findPublishableKey()) {
      log.hint("(bazada başqa aktiv key var, pnpm dev:setup onu yazacaq)")
    }
  }
}

async function checkUrl(name, url, hint) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(3000) })
    log.ok(`${name}: ${url} (${response.status})`)
  } catch {
    log.warn(`${name} cavab vermir: ${url}`)
    log.hint(hint)
  }
}

async function main() {
  log.step("Tələblər")
  if (!checkPrerequisites()) {
    failures++
  }

  log.step("Quraşdırma")
  checkInstall()
  checkEnvFiles()

  log.step("Konteynerlər")
  const dockerRunning =
    capture("docker", ["info", "--format", "{{.ServerVersion}}"]) !== null
  if (dockerRunning && checkContainers()) {
    log.step("Verilənlər bazası")
    checkDatabase()
  }

  log.step("Serverlər (pnpm dev işləyirsə)")
  await checkUrl(
    "Backend",
    "http://localhost:9000/health",
    "pnpm dev və ya pnpm backend:dev"
  )
  await checkUrl(
    "Storefront",
    "http://localhost:8000",
    "pnpm dev və ya pnpm storefront:dev"
  )

  console.log(
    failures
      ? `\n${failures} problem tapıldı. Əksəriyyətini \`pnpm dev:setup\` düzəldir.`
      : "\nHər şey qaydasındadır."
  )
  process.exit(failures ? 1 : 0)
}

main()
