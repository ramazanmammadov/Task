# Shop

Onlayn mağaza: Medusa v2 backend + admin, Next.js storefront. Turborepo monorepo, pnpm.

```text
apps/
  backend/      Medusa API (:9000) + admin panel (:9000/app)
  storefront/   Next.js mağaza (:8000)
docs/
  adr/          Arxitektura qərarları
  design.md     Dizayn tokenləri və ana səhifə blokları
docker-compose.yml   Postgres + Redis
```

## Tələblər

- Node.js 22.23+ (Node 24 ilə yoxlanılıb, `.nvmrc` var)
- pnpm 11 (`corepack enable` kifayətdir)
- Docker + Docker Compose

## Başlanğıc

```bash
corepack enable
pnpm dev:setup     # env faylları, secret-lər, konteynerlər, migration, admin, publishable key
pnpm dev
```

| Ünvan | Nə |
| --- | --- |
| <http://localhost:8000> | Mağaza |
| <http://localhost:9000/app> | Admin panel (`admin@shop.local` / `supersecret`) |
| `http://localhost:9000/store/...` | Store API |

`pnpm dev:setup` təkrar işə salına bilər, mövcud olanı dəyişmir. Nə isə işləmirsə: `pnpm dev:check`. Əl ilə quraşdırma və portları dəyişmək: [docs/GUIDE.md](docs/GUIDE.md#2-ilk-quraşdırma).

## Əmrlər

```bash
pnpm dev                 # hər iki tətbiq
pnpm backend:dev         # yalnız backend
pnpm storefront:dev      # yalnız storefront
pnpm dev:check           # mühit diaqnostikası
pnpm backend:seed        # 50 demo məhsul
pnpm lint
pnpm typecheck
pnpm format
pnpm build
pnpm infra:down          # konteynerləri dayandır (məlumat volume-da qalır)
```

Backend testləri: `cd apps/backend && pnpm run test:unit` (integration testləri işləyən Postgres tələb edir).

## Komanda üçün

**Tam təlimat: [docs/GUIDE.md](docs/GUIDE.md)**. Orada quraşdırma, arxitektura, git axını, deploy və problemlərin həlli var.

**Kod qaydaları və fayl şablonları** (hər dəyişiklik bunlara uyğun yazılır): [backend](docs/conventions/backend.md), [storefront](docs/conventions/storefront.md).

Hər commit-də pre-commit hook stage olunmuş faylları ESLint və Prettier ilə yoxlayır.

AI köməkçiləri üçün qaydalar [CLAUDE.md](CLAUDE.md) və [AGENTS.md](AGENTS.md)-dədir.
