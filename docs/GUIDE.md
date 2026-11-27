# Layihə təlimatı

Bu sənəd layihədə işləyən hər kəs üçündür. Mağazanı necə qurmaq, işə salmaq, harada nə yazmaq, kodu necə yoxlamaq və deploy etmək burada izah olunur. Qısa başlanğıc üçün [README.md](../README.md), qərarların səbəbləri üçün [adr/](adr/), dizayn üçün [design.md](design.md) faylına baxın.

**Kod yazmaq üçün məcburi qaydalar və fayl şablonları:** [conventions/backend.md](conventions/backend.md) və [conventions/storefront.md](conventions/storefront.md). Hər yeni fayl həmin sənədlərdəki struktura, adlandırmaya və şablona uyğun yazılır.

## Mündəricat

1. [Layihə haqqında](#1-layihə-haqqında)
2. [İlk quraşdırma](#2-ilk-quraşdırma)
3. [Gündəlik iş](#3-gündəlik-iş)
4. [Qovluq strukturu: harada nə yazılır](#4-qovluq-strukturu-harada-nə-yazılır)
5. [Backend: arxitektura qaydaları](#5-backend-arxitektura-qaydaları)
6. [Backend: addım-addım nümunə](#6-backend-addım-addım-nümunə)
7. [Admin paneli genişləndirmək](#7-admin-paneli-genişləndirmək)
8. [Storefront](#8-storefront)
9. [Dizayn qaydaları](#9-dizayn-qaydaları)
10. [Kod standartları](#10-kod-standartları)
11. [Git iş axını](#11-git-iş-axını)
12. [Testlər](#12-testlər)
13. [Asılılıqlar və versiyalar](#13-asılılıqlar-və-versiyalar)
14. [Production deploy](#14-production-deploy)
15. [Problemlərin həlli](#15-problemlərin-həlli)
16. [Açıq qərarlar və növbəti işlər](#16-açıq-qərarlar-və-növbəti-işlər)
17. [AI köməkçiləri ilə işləmək](#17-ai-köməkçiləri-ilə-işləmək)

---

## 1. Layihə haqqında

Onlayn mağaza. Backend [Medusa v2](https://docs.medusajs.com) üzərindədir: məhsul, səbət, sifariş, ödəniş, endirim, anbar, müştəri və admin panel hazır gəlir. Biz yalnız bizə xas olanı əlavə edirik.

```text
                 ┌────────────────────────┐
   Müştəri  ───▶ │ Storefront (Next.js)   │  :8000
                 └───────────┬────────────┘
                             │ Store API (+ publishable key)
                 ┌───────────▼────────────┐
   Admin    ───▶ │ Medusa backend         │  :9000   admin: :9000/app
                 │  modullar + workflow-lar│
                 └─────┬────────────┬─────┘
                       │            │
                ┌──────▼───┐  ┌─────▼─────┐
                │ Postgres │  │  Redis    │
                │  :5433   │  │  :6381    │
                └──────────┘  └───────────┘
```

| Hissə | Texnologiya | Versiya |
| --- | --- | --- |
| Monorepo | pnpm workspaces + Turborepo | pnpm 11 |
| Backend | Medusa | 2.23.0 (dəqiq bağlı) |
| Storefront | Next.js App Router + Tailwind CSS 3 | Next 16, React 19 |
| Baza | PostgreSQL | 17 |
| Növbə/kəş/kilid | Redis | 7 |
| Axtarış | Medusa search modulu (Postgres) | — |
| Node.js | | 22.23+ (24-də yoxlanılıb) |

**Arxitektura pattern-i:** modulyar monolit. Backend bir proses kimi deploy olunur, içində isə bir-birindən təcrid olunmuş modullar var (product, cart, order... və bizim öz modullarımız). Modullar bir-birinin cədvəlinə toxunmur, aralarındakı əlaqə **link**-lərlə qurulur. Biznes məntiqi **workflow**-lardadır.

---

## 2. İlk quraşdırma

### Tələblər

- Node.js 22.23 və ya yuxarı. Layihə Node 24 ilə yoxlanılıb; `.nvmrc` var, `nvm use` və ya `fnm use` kifayətdir.
- pnpm 11: `corepack enable` kifayətdir, versiya `package.json`-dakı `packageManager` sahəsindən götürülür.
- Docker və Docker Compose. Linux-da istifadəçiniz `docker` qrupunda olmalıdır.

### Bir əmrlə quraşdırma

```bash
git clone <repo> && cd <repo>
corepack enable
pnpm dev:setup
pnpm dev
```

`pnpm dev:setup` (`scripts/setup.mjs`) bunları edir:

1. Node, pnpm və Docker-i yoxlayır.
2. Yoxdursa, `.env`, `apps/backend/.env` və `apps/storefront/.env.local` fayllarını template-lərdən yaradır. Backend secret-lərini (`JWT_SECRET`, `COOKIE_SECRET`, `AUTH_MFA_ENCRYPTION_KEY`) təsadüfi generasiya edir. Bazanın və Redis-in portlarını kök `.env`-dən götürür.
3. `pnpm install --frozen-lockfile` edir.
4. Postgres və Redis-i işə salır və hazır olmalarını gözləyir.
5. Migration-ları işlədir. İlk dəfə işləyəndə demo region, 4 məhsul və publishable key yaradılır.
6. Admin istifadəçi yaradır: `admin@shop.local` / `supersecret`. Başqa məlumatlarla yaratmaq üçün: `ADMIN_EMAIL=... ADMIN_PASSWORD=... pnpm dev:setup`.
7. `medusa build` ilə backend tiplərini (`.medusa/types`) generasiya edir. Bu tiplər olmadan `pnpm typecheck` keçmir. `pnpm dev` onları hər işə düşəndə yeniləyir.
8. Publishable key-i bazadan götürüb storefront-un `.env.local` faylına yazır.
9. `pnpm install` zamanı git pre-commit hook-u da qoşulur (bax: [§11](#11-git-iş-axını)).

Skripti təkrar işə salmaq təhlükəsizdir: mövcud fayllar, secret-lər, istifadəçilər və məlumat dəyişmir, yalnız çatışmayan hissələr yaradılır. Bir şey işləmirsə, ilk addım `pnpm dev:check`-dir (bax: [Problemlərin həlli](#15-problemlərin-həlli)).

Mağazada daha çox məhsul görmək üçün `pnpm backend:seed` 50 demo məhsul əlavə edir. Axtarış indeksi ilk dəfə backend işə düşəndə doldurulur. Ona görə seed-i backend heç işləmədən əvvəl etsəniz, məhsullar axtarışda yalnız `pnpm dev`-dən sonra görünəcək.

| Ünvan | Nə |
| --- | --- |
| <http://localhost:8000> | Mağaza (`/dk` kimi ölkə koduna yönləndirir) |
| <http://localhost:9000/app> | Admin panel |
| `http://localhost:9000/store/*` | Store API (publishable key tələb edir) |
| `http://localhost:9000/admin/*` | Admin API (admin girişi tələb edir) |

### İlk gün

1. `pnpm dev:setup`, sonra `pnpm dev`. Mağazanı açın, bir məhsulu səbətə atın, admin paneldə məhsulu və sifarişləri tapın.
2. `pnpm dev:check`: hər sətir `[ok]` olmalıdır.
3. Bu sənədin [4](#4-qovluq-strukturu-harada-nə-yazılır) və [5](#5-backend-arxitektura-qaydaları)-ci bölmələrini, sonra işləyəcəyiniz tərəfin qaydalarını oxuyun: [backend](conventions/backend.md), [storefront](conventions/storefront.md).
4. Yoxlamaları işə salın: `pnpm lint`, `pnpm typecheck`, `cd apps/backend && pnpm run test:unit`. Hamısı keçməlidir. Keçmirsə, mühitdə problem var.
5. VS Code tövsiyə olunan genişlənmələri təklif edəcək (`.vscode/extensions.json`). Onları quraşdırın: saxlayanda format, ESLint və Tailwind avtomatik işləyir.

### Əl ilə quraşdırma

Skriptin gördüyü işi addım-addım görmək və ya skriptsiz qurmaq lazım olsa:

```bash
pnpm install
cp .env.example .env
pnpm infra:up                        # docker compose ps: hər ikisi "healthy" olmalıdır

cp apps/backend/.env.template apps/backend/.env
# JWT_SECRET, COOKIE_SECRET, AUTH_MFA_ENCRYPTION_KEY: hər biri üçün `openssl rand -hex 32`

cd apps/backend
pnpm exec medusa db:migrate
pnpm exec medusa user -e <email> -p <parol>
cd ../..

cp apps/storefront/.env.template apps/storefront/.env.local
docker compose exec -T postgres psql -U medusa -d medusa -tAc \
  "select token from api_key where type='publishable' and deleted_at is null limit 1"
# çıxan dəyəri .env.local-da NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY= sətrinə yazın
```

### Mühit dəyişənləri

**Kök `.env`** (yalnız docker-compose üçün):

| Dəyişən | Defolt | Qeyd |
| --- | --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | `medusa` | |
| `POSTGRES_PORT` | `5433` | 5432 çox vaxt məşğul olur |
| `REDIS_PORT` | `6381` | |

**`apps/backend/.env`:**

| Dəyişən | Məqsəd |
| --- | --- |
| `DATABASE_URL` | `postgres://medusa:medusa@localhost:5433/medusa` |
| `REDIS_URL` | `redis://localhost:6381`. Boş qalsa, backend in-memory modullarla işləyir (yalnız sınaq üçün) |
| `STORE_CORS` | Storefront-un origin-i (`http://localhost:8000`) |
| `ADMIN_CORS` | Admin-in origin-i |
| `AUTH_CORS` | Hər ikisi |
| `JWT_SECRET`, `COOKIE_SECRET` | Production-da boş olarsa backend açılmır |
| `AUTH_MFA_ENCRYPTION_KEY` | Admin 2FA üçün |

**`apps/storefront/.env.local`:**

| Dəyişən | Məqsəd |
| --- | --- |
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | Məcburi |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | `http://localhost:9000` |
| `NEXT_PUBLIC_DEFAULT_REGION` | URL-də ölkə kodu olmadıqda istifadə olunan defolt ölkə (hazırda `dk`) |
| `NEXT_PUBLIC_BASE_URL` | Canonical URL, sitemap, robots |
| `NEXT_PUBLIC_STRIPE_KEY` və s. | Yalnız həmin ödəniş provayderi qoşulanda |

Yeni dəyişən əlavə edəndə onu həm də `.env.template`-ə (və ya kökdə `.env.example`-ə) dəyərsiz yazın. `.env` faylları heç vaxt commit olunmur.

---

## 3. Gündəlik iş

```bash
pnpm dev                  # backend + storefront (Docker işləyirsə, konteynerlər özləri qalxır)
pnpm backend:dev          # yalnız backend
pnpm storefront:dev       # yalnız storefront
pnpm dev:check            # mühit diaqnostikası: env, konteynerlər, baza, key, serverlər
pnpm dev:setup            # çatışmayan hissələri bərpa et (təhlükəsiz)

pnpm lint                 # ESLint (backend: medusa lint)
pnpm typecheck            # tsc --noEmit, hər iki tətbiq
pnpm format               # Prettier ilə formatla
pnpm format:check         # yalnız yoxla
pnpm build                # hər iki tətbiq

pnpm backend:seed         # 50 demo məhsul (təkrar işə salmaq təhlükəsizdir)
pnpm infra:up             # konteynerləri əl ilə qaldır
pnpm infra:down           # konteynerləri dayandır (məlumat qalır)
```

Backend əmrləri `apps/backend` qovluğundan işlədilir:

```bash
pnpm exec medusa db:migrate                 # yeni migration-lar + link sinxronu
pnpm exec medusa db:generate <modul>        # öz modulunun modeli dəyişəndə
pnpm exec medusa db:rollback <modul>        # modulun son migration-unu geri al
pnpm exec medusa exec ./src/scripts/<fayl>.ts   # birdəfəlik skript
pnpm exec medusa user -e <email> -p <parol>
```

**Bazanı tamamilə sıfırlamaq** (bütün lokal məlumat silinir):

```bash
docker compose down -v
# storefront-un köhnə key-i artıq etibarsızdır: .env.local-da NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY= sətrini boşaldın
pnpm dev:setup
```

---

## 4. Qovluq strukturu: harada nə yazılır

```text
.
├── apps/
│   ├── backend/
│   │   ├── medusa-config.ts         Modullar, Redis, CORS, secret-lər
│   │   ├── integration-tests/http/  HTTP integration testləri (nümunə: health.spec.ts)
│   │   ├── .env.test                Testlərin qoşulduğu lokal Postgres
│   │   └── src/
│   │       ├── admin/               Admin panel widget-ləri və səhifələri (React)
│   │       ├── api/
│   │       │   ├── admin/<yol>/route.ts   /admin/* endpoint-ləri
│   │       │   ├── store/<yol>/route.ts   /store/* endpoint-ləri
│   │       │   └── middlewares.ts         Validasiya, auth, allowFields (tək fayl)
│   │       ├── jobs/                Cron işləri
│   │       ├── links/               Modullar arası əlaqələr
│   │       ├── migration-scripts/   db:migrate zamanı bir dəfə işləyən data skriptləri
│   │       ├── modules/<ad>/        Öz modullarımız: models/, service.ts, index.ts, migrations/
│   │       ├── scripts/             medusa exec skriptləri
│   │       ├── search/              Məhsul axtarış indeksi
│   │       ├── subscribers/         Event dinləyiciləri
│   │       └── workflows/<ad>/      Biznes məntiqi: index.ts + steps/
│   └── storefront/
│       ├── tailwind.config.js       Dizayn tokenləri
│       └── src/
│           ├── app/[countryCode]/   Route-lar: (main) və (checkout) qrupları
│           ├── lib/data/            Backend-ə bütün sorğular ("use server")
│           ├── lib/util/            Köməkçi funksiyalar
│           └── modules/<feature>/   UI: components/ + templates/
├── docs/                            Bu təlimat, ADR-lər, dizayn
├── scripts/                         dev:setup və dev:check (yalnız Node built-in-ləri)
├── .vscode/                         Tövsiyə olunan genişlənmələr və ümumi ayarlar
├── .claude/settings.json, .mcp.json Komanda üçün Claude Code: Medusa skill-ləri və docs MCP
├── docker-compose.yml
├── CLAUDE.md / AGENTS.md            AI köməkçiləri üçün qaydalar
└── turbo.json
```

| Tapşırıq | Fayl |
| --- | --- |
| Yeni store endpoint | `apps/backend/src/api/store/<yol>/route.ts` |
| Yeni admin endpoint | `apps/backend/src/api/admin/<yol>/route.ts` |
| Body/query validasiyası | `validators.ts` + `src/api/middlewares.ts` |
| Biznes məntiqi | `apps/backend/src/workflows/<ad>/` |
| Yeni cədvəl/data modeli | `apps/backend/src/modules/<ad>/models/` |
| Mövcud modelə sahə əlavə etmək (məs. məhsula "brend") | Öz modulunda model + `src/links/` |
| Sifariş yaranıb, email göndər | `apps/backend/src/subscribers/` |
| Hər gecə hesabat | `apps/backend/src/jobs/` |
| Admin-də yeni düymə/blok | `apps/backend/src/admin/widgets/` |
| Admin-də yeni səhifə | `apps/backend/src/admin/routes/` |
| Storefront-da backend sorğusu | `apps/storefront/src/lib/data/<resurs>.ts` |
| Storefront-da yeni səhifə | `apps/storefront/src/app/[countryCode]/(main)/<yol>/page.tsx` |
| Storefront komponenti | `apps/storefront/src/modules/<feature>/components/` |

---

## 5. Backend: arxitektura qaydaları

### Əsas anlayışlar

| Anlayış | Nədir | Qayda |
| --- | --- | --- |
| **Modul** | Bir domenin data modelləri + service. Məsələn `product`, `cart` və ya bizim `content` | Başqa modulu import etmir, başqa modulun cədvəlinə toxunmur |
| **Service** | `MedusaService({ Model })` CRUD metodlarını avtomatik yaradır: `listX`, `retrieveX`, `createXs`, `updateXs`, `deleteXs` | Yalnız öz modulunun datası ilə işləyir |
| **Link** | İki modulun modelləri arasında əlaqə (`defineLink`) | Ayrıca cədvəldə saxlanılır, modullar təcrid qalır |
| **Workflow** | Addımlardan (step) ibarət əməliyyat. Hər addımın kompensasiyası (geri qaytarılması) ola bilər | **Bütün yazma əməliyyatları buradan keçir** |
| **Query** | Bir neçə modul və link üzərindən oxuma (`query.graph`) | Oxuma üçün |
| **Route** | HTTP endpoint (`route.ts`) | Nazik qalır: validasiya edilmiş input → workflow → cavab |
| **Subscriber** | Event-ə reaksiya (`order.placed`, `product.created`...) | Yan təsirlər: email, inteqrasiya, sinxron |
| **Job** | Cron üzrə işləyən tapşırıq | |

### Qaydalar

1. **Route-da biznes məntiqi olmur.** Route input-u qəbul edir, workflow-u işə salır, nəticəni qaytarır.
2. **Commerce datasını dəyişmək üçün Medusa-nın hazır workflow-larından istifadə edin** (`@medusajs/medusa/core-flows`: `createProductsWorkflow`, `addToCartWorkflow` və s.). Service-i birbaşa çağırmayın. Əks halda link-lər, event-lər və anbar uyğunsuz qala bilər.
3. **Hazır davranışı dəyişmək lazımdırsa**, əvvəlcə workflow hook-larına, `additional_data`-ya və ya yeni route-a baxın. Core route-u eyni yolda yenidən yazmaq onu tam əvəz edir, buna görə son variant kimi istifadə edin.
4. **Xam SQL yazmayın**, `pg` və ya ORM-i birbaşa import etməyin.
5. **Import-lar `@medusajs/framework/*` alt yollarından gəlir:** `/utils`, `/http`, `/workflows-sdk`, `/types`, `/zod`. `@medusajs/utils` kimi paketlərdən birbaşa import etmək olmaz.
6. **Zod `@medusajs/framework/zod`-dan götürülür**, öz zod versiyamızdan yox.
7. **Modul adı yalnız hərf, rəqəm və `_` ola bilər:** `my-module` səhvdir, `my_module` düzgündür.
8. **Model dəyişəndən sonra `db:generate <modul>` mütləqdir.** Əks halda dəyişiklik bazaya düşmür və heç bir xəta da çıxmır.
9. **Mövcud migration faylını redaktə etməyin**, yenisini yaradın.
10. **Express 5 sintaksisi:** wildcard `/{*splat}` kimi yazılır, `(a|b)`, `?`, `+` sintaksisi boot zamanı xəta verir.

### Store və admin route-larının fərqi

- `/store/*` publishable key tələb edir. Müştəri girişi isə opsionaldır.
- `/admin/*` admin istifadəçisi tələb edir (session, bearer və ya API key).
- Core store route-ları yalnız icazə verilmiş sahələri qaytarır. Link olunmuş sahəni `?fields=` ilə almaq üçün `middlewares.ts`-də `allowFields("brand.id", "brand.name")` əlavə etmək lazımdır. Əks halda sahə səssizcə atılır.

---

## 6. Backend: addım-addım nümunə

Tam, yoxlanılmış nümunə (`brand` domeni) [conventions/backend.md](conventions/backend.md)-dədir:
- model, service və modul;
- kompensasiyalı create, update və delete step-ləri və workflow-lar, event-lər;
- admin və store API (validasiya, `query.graph`, pagination);
- link, subscriber, admin səhifəsi;
- modul və HTTP testləri.

Kod Medusa 2.23.0-da işə salınaraq yoxlanılıb: testlər keçir, admin CRUD və store endpoint işləyir. Yeni domen yazanda onu şablon kimi götürün.

Qısa ardıcıllıq:

1. `src/modules/<domain>/`: model → service → `events.ts` → `index.ts`, sonra `medusa-config.ts`-də qeydiyyat.
2. `pnpm exec medusa db:generate <domain>` və `pnpm exec medusa db:migrate`.
3. `src/workflows/<domain>/steps/` → `src/workflows/<domain>/<verb>-<entity>.ts`.
4. `src/api/admin/<entities>/`: `validators.ts`, `query-config.ts`, `route.ts`, `[id]/route.ts`. Sonra `src/api/middlewares.ts`.
5. Lazım olsa: link, subscriber, admin səhifəsi, store route.
6. Testlər: `src/modules/<domain>/__tests__/service.spec.ts`, `integration-tests/http/admin-<entities>.spec.ts`.

> Workflow funksiyasının içi **yalnız workflow-u təsvir edir**, icra zamanı işləmir. Orada `if`, `await` və birbaşa dəyər manipulyasiyası olmaz. Bunlar üçün `transform()` və `when()` istifadə olunur.

Bir neçə modulu birlikdə oxumaq üçün (məsələn, məhsul və onun brendi) Query istifadə olunur:

```ts
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
const { data: products } = await query.graph({
  entity: "product",
  fields: ["id", "title", "brand.*"],
  filters: { id: productIds },
})
```

### Scheduled job

`src/jobs/daily-report.ts`

```ts
import { MedusaContainer } from "@medusajs/framework/types"

export default async function dailyReport(container: MedusaContainer) {
  // ...
}

export const config = {
  name: "daily-report",
  schedule: "0 3 * * *", // hər gün 03:00
}
```

`_` ilə başlayan fayllar, `index.ts` və testlər `jobs/` və `subscribers/` qovluqlarında yüklənmir. Ortaq köməkçiləri `_helpers.ts` kimi adlandırın.

---

## 7. Admin paneli genişləndirmək

Admin panel backend-in içindədir (`/app`), React + `@medusajs/ui` ilə yazılır.

**Widget**, yəni mövcud səhifəyə blok əlavə etmək: `src/admin/widgets/product-widget.tsx`

```tsx
import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Container, Heading } from "@medusajs/ui"

const ProductWidget = () => {
  return (
    <Container>
      <Heading level="h2">Əlavə məlumat</Heading>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product.details.after",
})

export default ProductWidget
```

**Yeni səhifə:** `src/admin/routes/<entities>/page.tsx`. Yan menyuda görünməsi üçün `defineRouteConfig({ label })` export olunur. Sorğular `src/admin/lib/sdk.ts` və `@tanstack/react-query` ilə göndərilir. Şablon: [conventions/backend.md](conventions/backend.md#admin-səhifəsi).

Admin komponentləri öz admin API endpoint-lərimizə müraciət edir, məsələn `/admin/brands`. Sorğu session cookie ilə avtomatik autentifikasiya olunur.

---

## 8. Storefront

Medusa-nın rəsmi Next.js starter-i əsasında qurulub. Səbət, checkout, hesab, sifarişlər, kateqoriya və axtarış hazırdır. Əsas işimiz dizaynı dəyişmək və öz bloklarımızı əlavə etməkdir.

Qatlar, adlandırma, data, komponent və stil qaydaları, həmçinin səhifə, template, server və client komponent, data funksiyası şablonları [conventions/storefront.md](conventions/storefront.md)-dədir. Ən vaciblərini lint məcburi edir:
- UI kodu SDK-nı çağırmır, bütün sorğular `src/lib/data/`-dadır.
- Class-larda hex rəng olmur.
- Dərin nisbi import olmur.

Bu storefront-a xas iki məqam:
- **URL ölkə kodu ilə başlayır** (`/dk/...`). Region, valyuta və qiymət ondan asılıdır. `src/middleware.ts` ölkə kodunu təyin edib yönləndirir.
- **UI primitivləri** (`Button`, `Heading`, `Text`, `clx`) `@modules/common/components/ui`-dəndir. `@medusajs/ui` storefront-da istifadə olunmur.

### Ana səhifəyə blok əlavə etmək

1. `src/modules/home/components/<blok>/index.tsx` faylında komponenti yazın ([storefront şablonları](conventions/storefront.md#5-şablonlar)).
2. `src/app/[countryCode]/(main)/page.tsx`-də düzgün sıraya qoyun.
3. Blokların sırası və adları [design.md](design.md)-də göstərilib: slayder, info blokları, məhsul tabları, günün təklifi və s.

Ana səhifə `revalidate = 60` ilə statikdir, yəni dəyişiklik ən gec 60 saniyəyə görünür.

---

## 9. Dizayn qaydaları

Tam siyahı: [design.md](design.md).

- Rəng, kölgə, radius və şrift **yalnız tokenlərdən** götürülür:

  ```tsx
  <button className="bg-brand-yellow hover:bg-brand-yellow-dark text-brand-navy rounded-brand shadow-card font-sans">
    Səbətə at
  </button>
  ```

- Komponentə hex kodu (`#233851`) və ya `style={{ color }}` yazmaq olmaz. Lazım olan rəng yoxdursa, əvvəlcə `tailwind.config.js` və `design.md`-yə token əlavə edin.
- Başlıqlar üçün `font-display` (Montserrat), qalan hər şey üçün `font-sans` (Overpass) istifadə olunur.
- Mobil üçün əvvəlcə dizayn edin (mobile-first): 320px enində üfüqi scroll olmamalıdır.
- Şəkillər üçün `next/image` istifadə olunur.

---

## 10. Kod standartları

- **TypeScript**, `any` istifadə edilmir.
- **Format:** Prettier edir (`.prettierrc.json`): nöqtəli vergül yoxdur, ikiqat dırnaq, 2 boşluq girinti. VS Code saxlayanda formatlayır, əl ilə: `pnpm format`. Markdown fayllar formatlanmır. Formatı əl ilə mübahisə etməyin, Prettier nə edirsə, o qəbul olunur.
- **Adlandırma:**

  | Nə | Format |
  | --- | --- |
  | Fayllar | kebab-case |
  | Tip və siniflər | PascalCase |
  | Funksiya və dəyişənlər | camelCase |
  | DB sütunları | snake_case |
  | Modul adları | snake_case |

- **Dil:** UI mətnləri Azərbaycan dilində yazılır. Kod, identifikatorlar, kod şərhləri və commit mesajları ingilis dilində.
- **Struktur və pattern:** [conventions/backend.md](conventions/backend.md), [conventions/storefront.md](conventions/storefront.md). Sənəddə olmayan yeni pattern lazımdırsa, əvvəlcə sənəd PR ilə dəyişir, sonra kod.
- **Lint:** `pnpm lint` keçməlidir.
  - Backend `@medusajs/eslint-plugin` qaydalarına tabedir. Preset-də xəbərdarlıq olan qaydalar bizdə xətadır (`apps/backend/eslint.config.ts`).
  - Storefront-da əlavə layihə qaydaları var (`apps/storefront/eslint.config.mjs`).
  - Qaydanı söndürmək, `eslint-disable` yazmaq olmaz. Kodu düzəldin.
- Kodda, şərhlərdə və commit-lərdə emoji yazılmır.

- **Tiplər:** `pnpm typecheck` keçməlidir.

> **Məlum vəziyyət:** lint-də xəta yoxdur. Storefront-da starter-dən gələn 28 xəbərdarlıq qalır (əsasən `react-hooks/set-state-in-effect`). Fayla toxunduqca həmin fayldakıları düzəldin, yenisini əlavə etməyin.

---

## 11. Git iş axını

- `main` həmişə işlək vəziyyətdə qalır və birbaşa push edilmir.
- Branch adları: `feat/<qısa-ad>`, `fix/<qısa-ad>`, `chore/<qısa-ad>`, `docs/<qısa-ad>`.
- **Pre-commit hook** (husky + lint-staged) hər commit-də yalnız stage olunmuş fayllarda işləyir:
  1. ESLint `--fix` işləyir. Düzəlməyən xəta commit-i dayandırır.
  2. Prettier formatlayır və düzəlişləri commit-ə əlavə edir.

  Hook `pnpm install` zamanı avtomatik qoşulur. Konfiqurasiya: `lint-staged.config.mjs`, `.husky/pre-commit`. `git commit --no-verify` istifadə olunmur: hook-un tutduğu xəta CI-da və ya review-da yenə çıxacaq.
- Commit mesajları [Conventional Commits](https://www.conventionalcommits.org) formatında yazılır: `feat(storefront): add product tabs block`, `fix(backend): validate banner url`.
- PR-dan əvvəl yoxlayın:
  - [ ] `pnpm format:check`, `pnpm lint`, `pnpm typecheck` və `pnpm build` keçir
  - [ ] Dəyişən tərəfin conventions yoxlama siyahısı ([backend](conventions/backend.md#7-pr-dan-əvvəl-yoxlama-siyahısı), [storefront](conventions/storefront.md#6-pr-dan-əvvəl-yoxlama-siyahısı)) keçilib
  - [ ] Model dəyişibsə, migration yaradılıb və commit olunub
  - [ ] Yeni env dəyişəni `.env.template` / `.env.example`-ə əlavə olunub
  - [ ] Backend məntiqi üçün test yazılıb
  - [ ] UI dəyişikliyi mobil və desktop-da yoxlanılıb, PR-a ekran şəkli əlavə olunub
  - [ ] Əhəmiyyətli qərar varsa, `docs/adr/`-də ADR yazılıb
- Commit olunmayan fayllar: `.env`, `.env.local` və digər şəxsi env-lər, `node_modules`, `.medusa/`, `.next/`, `*.tsbuildinfo`, `.claude/settings.local.json`. `.env.template`, `.env.example` və `apps/backend/.env.test` commit olunur, onlarda secret yoxdur.

---

## 12. Testlər

Backend-də Jest istifadə olunur. Storefront-da hələ test dəsti yoxdur.

```bash
cd apps/backend
pnpm run test:unit                    # src/**/__tests__/**/*.unit.spec.ts
pnpm run test:integration:modules     # src/modules/*/__tests__/**
pnpm run test:integration:http        # integration-tests/http/*.spec.ts
pnpm run test:unit -- -t "ad"         # tək test
```

- Hazır nümunələr: unit test `src/lib/__tests__/region-store-policies.unit.spec.ts`, HTTP testi `integration-tests/http/health.spec.ts`. Modul testi və admin auth ilə CRUD testi şablonları [conventions/backend.md §6](conventions/backend.md#6-testlər)-dadır. Admin endpoint testlərində `integration-tests/helpers/admin-headers.ts` istifadə olunur.
- Integration testləri işləyən Postgres tələb edir (konteynerlər qalxmış olmalıdır). Hər test işi müvəqqəti baza yaradıb sonda silir. Qoşulma məlumatları `apps/backend/.env.test` faylındadır. Kök `.env`-də portu dəyişmisinizsə, oranı da dəyişin.
- HTTP testləri `medusaIntegrationTestRunner`, modul testləri `moduleIntegrationTestRunner` ilə yazılır (`@medusajs/test-utils`).
- Hər workflow üçün ən azı bir integration testi yazın: uğurlu ssenari və kompensasiya.

---

## 13. Asılılıqlar və versiyalar

- **Paket menecer yalnız pnpm-dir.** `npm install` və ya `yarn` işlətməyin, ikinci lockfile yaranmamalıdır.
- **Paketi onu istifadə edən tətbiqə əlavə edin**, kökə yox: `cd apps/backend && pnpm add <paket>`.
- **Bütün `@medusajs/*` paketləri eyni dəqiq versiyada saxlanılır** (hazırda `2.23.0`). Yeniləyəndə hamısını birlikdə dəyişin, sonra `pnpm install` və `db:migrate` işlədin, sonra testləri yoxlayın.
- **pnpm `minimumReleaseAge` siyasəti aktivdir:** son 24 saatda çıxan versiyalar quraşdırılmır, bu, supply-chain hücumlarından qoruyur. Bu siyasəti söndürməyin. Lazım olan versiya bloklanıbsa, bir gün gözləyin və ya əvvəlki versiyanı götürün.
- **Build skriptləri:** pnpm yalnız `pnpm-workspace.yaml` → `allowBuilds` siyahısındakı paketlərin install skriptlərini işlədir. Yeni paket əlavə etmək istəyirsinizsə, əvvəlcə onun skriptinin nə etdiyini yoxlayın.
- `pnpm-lock.yaml` əl ilə redaktə edilmir.

---

## 14. Production deploy

> Bu bölmə plandır. Dockerfile və CI hələ yazılmayıb. Hədəf: [ADR-0001](adr/0001-stack.md)-ə uyğun olaraq bir VPS, Docker və Cloudflare.

### Backend build

```bash
cd apps/backend
pnpm run build            # nəticə: .medusa/server (admin: .medusa/server/public/admin)
```

`.medusa/server` müstəqil Node tətbiqidir. Serverdə belə işə salınır:

```bash
cd .medusa/server
pnpm install --prod
# env dəyişənləri (NODE_ENV=production və s.)
pnpm exec medusa db:migrate   # hər deploy-dan əvvəl
pnpm exec medusa start
```

### Production üçün yoxlama siyahısı

- [ ] `JWT_SECRET`, `COOKIE_SECRET`, `AUTH_MFA_ENCRYPTION_KEY` güclü və unikal olmalıdır. Production-da boş olsa, backend açılmır.
- [ ] `REDIS_URL` verilməlidir, əks halda in-memory modullar işləyir və bu production üçün yararsızdır.
- [ ] `STORE_CORS`, `ADMIN_CORS`, `AUTH_CORS` real domenlərə dəyişdirilməlidir.
- [ ] **Server/worker ayrılığı.** Medusa iki rejimdə işlədilə bilər:
  - `server`: API və admin;
  - `worker`: event-lər və cron işləri.

  Bunun üçün `medusa-config.ts`-ə `projectConfig.workerMode` əlavə edilməli və iki konteyner qaldırılmalıdır. Cron işləri yalnız `worker` və ya `shared` rejimində yüklənir.
- [ ] **Fayl saxlama.** Defolt `file-local` provayderi faylları diskə yazır. Production-da `file-s3` provayderi Cloudflare R2-yə qoşulmalıdır.
- [ ] Postgres üçün gündəlik avtomatik backup qurulmalıdır.
- [ ] Storefront `pnpm build && pnpm start` ilə işləyir. `NEXT_PUBLIC_*` dəyişənləri build zamanı koda yazılır, ona görə onlar dəyişəndə yenidən build lazımdır.
- [ ] Cloudflare: DNS, SSL, kəş qaydaları (API kəşlənməməlidir).

---

## 15. Problemlərin həlli

İlk addım həmişə `pnpm dev:check`-dir. O, Node/pnpm/Docker-i, env fayllarını, portların uyğunluğunu, konteynerləri, migration-ları, admin istifadəçini, publishable key-i və serverləri yoxlayır, hər problem üçün həll yolunu göstərir. Heç nəyi dəyişmir. Əksər problemləri `pnpm dev:setup` düzəldir.

| Simptom | Səbəb və həll |
| --- | --- |
| `port is already allocated` / `EADDRINUSE` | Port başqa proses tərəfindən tutulub. Kök `.env`-də `POSTGRES_PORT`/`REDIS_PORT`-u dəyişin və `apps/backend/.env`-dəki URL-ləri uyğunlaşdırın. 9000/8000 portlarında köhnə `pnpm dev` prosesi qala bilər. |
| `Publishable API key required in the request header` | `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` boşdur və ya bazanı sıfırladıqdan sonra açar dəyişib. Sətri boşaldıb `pnpm dev:setup` edin. |
| `pnpm backend:seed`-dən sonra məhsullar axtarışda yoxdur | Axtarış indeksi backend ilk dəfə işə düşəndə doldurulur. `pnpm dev`-i işə salın. |
| `pnpm typecheck`: `Parameter '...' implicitly has an 'any' type` (`query.graph` ətrafında) | `.medusa/types` köhnədir və ya yoxdur. `pnpm dev`-i bir dəfə işə salın və ya `cd apps/backend && pnpm exec medusa build`. |
| Commit `✖ eslint ...` ilə dayandı | Pre-commit hook lint xətası tapıb. Mesajdakı faylı düzəldib yenidən `git add` və `git commit` edin. Prettier düzəlişləri avtomatik əlavə olunur. |
| Hook işləmir (lint olmadan commit olunur) | `git config core.hooksPath` `.husky/_` göstərməlidir. Göstərmirsə: `pnpm install` və ya `pnpm exec husky`. |
| `pnpm doctor` / `pnpm setup` gözlənilməz iş görür | Bunlar pnpm-in öz əmrləridir. Bizimkilər: `pnpm dev:check`, `pnpm dev:setup`. |
| Storefront log-unda `TypeError: fetch failed` | Backend hələ hazır deyildi. `pnpm dev` hər ikisini eyni anda başladır. Backend hazır olduqdan sonra xəta keçməlidir. |
| `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` | Paket 24 saatdan təzədir. Bax: bölmə 13. |
| `ERR_PNPM_IGNORED_BUILDS` | Yeni paketin install skripti var. Yoxlayın, sonra `pnpm-workspace.yaml` → `allowBuilds`-a `true`/`false` yazın. |
| `Local Event Bus installed` xəbərdarlığı | `REDIS_URL` boşdur. |
| Model dəyişdi, amma bazada yoxdur | `pnpm exec medusa db:generate <modul>`, sonra `db:migrate` işlədin. |
| Link olunmuş sahə store cavabında yoxdur | `middlewares.ts`-də `allowFields(...)` əlavə edin. |
| CORS xətası | Backend `.env`-dəki `*_CORS` dəyişənlərinə origin-i əlavə edin və backend-i yenidən başladın. |
| Admin-ə giriş yoxdur | `pnpm exec medusa user -e <email> -p <parol>` ilə yeni admin yaradın. |
| Boot zamanı route matcher xətası | Express 4 sintaksisi istifadə olunub. Bax: bölmə 5, qayda 10. |

---

## 16. Açıq qərarlar və növbəti işlər

Ətraflı: [ADR-0001 → Növbəti addımlar](adr/0001-stack.md#növbəti-addımlar-açıq-qərarlar).

1. **Region və valyuta.** Demo data Avropa regionu və EUR ilə gəlir. Admin-də AZN regionu yaradılmalı və `NEXT_PUBLIC_DEFAULT_REGION` dəyişdirilməlidir.
2. **Ödəniş.** Yerli bank üçün custom payment provider yazılmalıdır.
3. **Ana səhifə məzmunu.** `content` modulu (bölmə 6-dakı nümunə) və admin səhifəsi.
4. **Storefront dizaynı.** Header, footer, məhsul kartı və ana səhifə blokları [design.md](design.md)-yə uyğun qurulmalıdır.
5. **Lokalizasiya.** Starter-in ingiliscə mətnləri Azərbaycan dilinə çevrilməlidir.
6. **Fayl saxlama, email, CI, Dockerfile-lar.** Bax: bölmə 14.

---

## 17. AI köməkçiləri ilə işləmək

- `CLAUDE.md` və `AGENTS.md` layihə qaydalarını AI köməkçiləri üçün təsvir edir. `apps/backend/CLAUDE.md` və `apps/storefront/CLAUDE.md` həmin tətbiqin conventions sənədini import edir. Ona görə Claude Code tətbiq qovluğunda işləyəndə şablonları avtomatik görür. Qaydalar dəyişəndə əvvəlcə conventions sənədini yeniləyin.
- Hər `@medusajs/*` paketinin içində quraşdırılmış versiyaya aid `AGENTS.md` var. Ən etibarlı mənbə odur:

  ```bash
  find node_modules -maxdepth 6 -path "*/@medusajs/<paket>/AGENTS.md" | head -1
  ```

- Medusa-nın rəsmi docs MCP serveri və skill-ləri layihəyə qoşulub. Claude Code bu qovluqda ilk dəfə açılanda onları təsdiqləməyi təklif edir:
  - `.mcp.json`: `medusa` docs MCP serveri.
  - `.claude/settings.json`: `medusa-dev` plugin-i (`building-with-medusa`, `building-storefronts` və s. skill-lər).

  Təklif gəlməsə, əl ilə qoşmaq olar:

  ```bash
  claude mcp add --transport http medusa https://docs.medusajs.com/mcp
  /plugin marketplace add medusajs/medusa-agent-skills
  /plugin install medusa-dev@medusa
  ```

- Şəxsi Claude Code ayarları `.claude/settings.local.json`-a yazılır, o fayl commit olunmur.

- AI-ın yazdığı kod da bu təlimatın qaydalarına tabedir: lint, test və PR yoxlama siyahısı ona da aiddir.
