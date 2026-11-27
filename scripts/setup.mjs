#!/usr/bin/env node
// Local development setup: `pnpm dev:setup`.
//
// Safe to re-run. Existing env files, secrets, users and data are kept; only
// missing pieces are created. Admin credentials can be overridden:
//   ADMIN_EMAIL=me@example.com ADMIN_PASSWORD=... pnpm dev:setup

import { randomBytes } from "node:crypto"
import { copyFileSync, existsSync } from "node:fs"
import {
  BACKEND_DIR,
  BACKEND_SECRETS,
  FILES,
  PUBLISHABLE_KEY_VAR,
  checkPrerequisites,
  findPublishableKey,
  infraConfig,
  log,
  portOf,
  psql,
  readEnv,
  rel,
  run,
  setEnvValues,
  sqlString,
} from "./lib.mjs"

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@shop.local"
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "supersecret"

function ensureRootEnv() {
  if (existsSync(FILES.rootEnv)) {
    log.ok(`${rel(FILES.rootEnv)} var`)
    return
  }
  copyFileSync(FILES.rootEnvExample, FILES.rootEnv)
  log.ok(`${rel(FILES.rootEnv)} yaradıldı (${rel(FILES.rootEnvExample)}-dən)`)
}

function ensureBackendEnv() {
  const infra = infraConfig()
  const created = !existsSync(FILES.backendEnv)

  if (created) {
    copyFileSync(FILES.backendEnvTemplate, FILES.backendEnv)
    // Point the new file at the ports from the root .env.
    setEnvValues(FILES.backendEnv, {
      DATABASE_URL: `postgres://${infra.user}:${infra.password}@localhost:${infra.postgresPort}/${infra.database}`,
      REDIS_URL: `redis://localhost:${infra.redisPort}`,
    })
  }

  const env = readEnv(FILES.backendEnv)
  const missing = BACKEND_SECRETS.filter((key) => !env[key])
  if (missing.length) {
    setEnvValues(
      FILES.backendEnv,
      Object.fromEntries(
        missing.map((key) => [key, randomBytes(32).toString("hex")])
      )
    )
  }

  if (created) {
    log.ok(`${rel(FILES.backendEnv)} yaradıldı, secret-lər generasiya olundu`)
  } else if (missing.length) {
    log.ok(
      `${rel(FILES.backendEnv)}: boş secret-lər dolduruldu (${missing.join(", ")})`
    )
  } else {
    log.ok(`${rel(FILES.backendEnv)} var`)
  }

  const current = readEnv(FILES.backendEnv)
  if (portOf(current.DATABASE_URL) !== infra.postgresPort) {
    log.warn(
      `DATABASE_URL portu kök .env-dəki POSTGRES_PORT (${infra.postgresPort}) ilə uyğun deyil`
    )
  }
  if (portOf(current.REDIS_URL) !== infra.redisPort) {
    log.warn(
      `REDIS_URL portu kök .env-dəki REDIS_PORT (${infra.redisPort}) ilə uyğun deyil`
    )
  }
}

function ensureAdminUser() {
  const count = psql(
    `select count(*) from "user" where email = ${sqlString(ADMIN_EMAIL)} and deleted_at is null`
  )
  if (count === null) {
    throw new Error("Postgres-də istifadəçi cədvəlini oxumaq olmadı")
  }
  if (Number(count) > 0) {
    log.ok(`Admin istifadəçi var: ${ADMIN_EMAIL}`)
    return false
  }
  run(
    "pnpm",
    ["exec", "medusa", "user", "-e", ADMIN_EMAIL, "-p", ADMIN_PASSWORD],
    {
      cwd: BACKEND_DIR,
    }
  )
  log.ok(`Admin istifadəçi yaradıldı: ${ADMIN_EMAIL}`)
  return true
}

function ensureStorefrontEnv() {
  if (!existsSync(FILES.storefrontEnv)) {
    copyFileSync(FILES.storefrontEnvTemplate, FILES.storefrontEnv)
    log.ok(`${rel(FILES.storefrontEnv)} yaradıldı`)
  } else {
    log.ok(`${rel(FILES.storefrontEnv)} var`)
  }

  const env = readEnv(FILES.storefrontEnv)
  const key = findPublishableKey()

  if (!key) {
    log.warn("Bazada aktiv publishable key tapılmadı")
    log.hint(
      "Admin → Settings → Publishable API Keys bölməsində yaradın və .env.local-a yazın"
    )
    return
  }
  if (env[PUBLISHABLE_KEY_VAR] === key) {
    log.ok("Publishable key bazadakı ilə uyğundur")
    return
  }
  if (env[PUBLISHABLE_KEY_VAR]) {
    log.warn(
      `${PUBLISHABLE_KEY_VAR} bazada tapılmayan bir dəyərdir, dəyişmirəm`
    )
    log.hint(
      "Baza sıfırlanıbsa, sətri silib `pnpm dev:setup`-ı təkrar işə salın"
    )
    return
  }
  setEnvValues(FILES.storefrontEnv, { [PUBLISHABLE_KEY_VAR]: key })
  log.ok("Publishable key bazadan götürülüb .env.local-a yazıldı")
}

function main() {
  console.log("Lokal mühit qurulur. Təkrar işə salmaq təhlükəsizdir.")

  log.step("1/7 Tələblər")
  if (!checkPrerequisites()) {
    console.log("\nYuxarıdakı xətaları düzəldib yenidən `pnpm dev:setup` edin.")
    process.exit(1)
  }

  log.step("2/7 Mühit faylları")
  ensureRootEnv()
  ensureBackendEnv()

  log.step("3/7 Asılılıqlar (pnpm install)")
  run("pnpm", ["install", "--frozen-lockfile"])

  log.step("4/7 Postgres və Redis (docker compose)")
  run("docker", ["compose", "up", "-d", "--wait"])

  log.step("5/7 Verilənlər bazası")
  run("pnpm", ["exec", "medusa", "db:migrate"], { cwd: BACKEND_DIR })
  const adminCreated = ensureAdminUser()

  log.step("6/7 Backend tipləri (medusa build)")
  // query.graph types live in .medusa/types; without them `pnpm typecheck`
  // fails on a fresh clone. `pnpm dev` regenerates them on every start.
  run("pnpm", ["exec", "medusa", "build"], { cwd: BACKEND_DIR })

  log.step("7/7 Storefront")
  ensureStorefrontEnv()

  log.step("Hazırdır")
  console.log(`
  pnpm dev                  backend + admin + storefront
  http://localhost:8000     mağaza
  http://localhost:9000/app admin: ${ADMIN_EMAIL}${adminCreated ? ` / ${ADMIN_PASSWORD}` : ""}

  pnpm backend:seed         50 demo məhsul əlavə et (istəyə görə)
  pnpm dev:check            problem olduqda mühiti yoxla
`)
}

try {
  main()
} catch (error) {
  log.fail(error instanceof Error ? error.message : String(error))
  console.log("\nProblemin səbəbini tapmaq üçün: pnpm dev:check")
  process.exit(1)
}
