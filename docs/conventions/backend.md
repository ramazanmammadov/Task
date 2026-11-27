# Backend kod qaydaları

`apps/backend`-də hər yeni kod bu sənədin strukturuna və şablonlarına uyğun yazılır. Başqa yol seçmək lazımdırsa, əvvəlcə bu sənədi dəyişin (PR ilə, səbəbi ilə), sonra kodu.

Arxitekturanın izahı [GUIDE.md §5](../GUIDE.md#5-backend-arxitektura-qaydaları)-dədir. Burada isə yalnız konkret qaydalar və şablonlar var. Şablonlar Medusa 2.23.0-da yoxlanılıb: tsc, lint, testlər və HTTP sorğuları keçir.

Qaydaların çoxunu `@medusajs/eslint-plugin` məcburi edir: workflow-da `if`/`try`/`await`, route-da service mutasiyası, model və modul adları, `Modules` / `ContainerRegistrationKeys` sabitləri və s. Lint xətası "stil" deyil, səhv koddur. Qaydanı söndürmək olmaz.

## 1. Dəyişiklik növü → fayllar

| Nə edirsiniz | Fayllar (sırası ilə) |
| --- | --- |
| Yeni data (cədvəl) | `modules/<domain>/models/<entity>.ts` → `service.ts` → `index.ts` → `medusa-config.ts` → `db:generate` → modul testi |
| Mövcud Medusa modelinə sahə/əlaqə (məhsula brend) | Öz modulunda model + `links/<a>-<b>.ts` → `db:migrate` |
| Yazma əməliyyatı (yarat, dəyiş, sil, hesabla) | `workflows/<domain>/steps/<verb>-<entity>.ts` → `workflows/<domain>/<verb>-<entity>.ts` → `workflows/<domain>/index.ts` |
| Admin endpoint | `api/admin/<entities>/validators.ts` → `query-config.ts` → `route.ts` / `[id]/route.ts` → `api/middlewares.ts` → HTTP testi |
| Store endpoint | `api/store/<entities>/...` eyni struktur, yalnız oxuma və ya müştəri əməliyyatı |
| Event-ə reaksiya | `modules/<domain>/events.ts`-də ad → workflow-da `emitEventStep` → `subscribers/<entity>-<event>.ts` |
| Dövri iş | `jobs/<name>.ts` (iş workflow çağırır) |
| Admin UI | `admin/routes/<entities>/page.tsx` və ya `admin/widgets/<zone>-<name>.tsx`, sorğular `admin/lib/sdk.ts` ilə |
| Medusa-nın hazır əməliyyatı (məhsul, səbət, sifariş) | Yeni kod yox: `@medusajs/medusa/core-flows` workflow-u, lazım olsa onun hook-u |

## 2. Qovluq strukturu

Nümunə domen: `brand`. Bütün yeni domenlər eyni formada olur.

```text
src/
├── modules/brand/
│   ├── models/brand.ts           Bir fayl = bir model
│   ├── service.ts                BrandModuleService
│   ├── events.ts                 BrandEvents: event adları
│   ├── index.ts                  BRAND_MODULE + Module(...)
│   ├── migrations/               Yalnız db:generate yaradır, əl ilə yazılmır
│   └── __tests__/service.spec.ts Modul testi
├── workflows/brand/
│   ├── steps/
│   │   ├── create-brand.ts       createBrandStep
│   │   ├── update-brand.ts
│   │   └── delete-brand.ts
│   ├── create-brand.ts           createBrandWorkflow
│   ├── update-brand.ts
│   ├── delete-brand.ts
│   └── index.ts                  Workflow-ların re-export-u
├── api/
│   ├── admin/brands/
│   │   ├── validators.ts         Zod sxemləri + tipləri
│   │   ├── query-config.ts       Default sahələr, list/retrieve konfiqi
│   │   ├── route.ts              GET (list), POST (create)
│   │   └── [id]/route.ts         GET, POST (update), DELETE
│   ├── store/brands/route.ts
│   └── middlewares.ts            Bütün route-ların validasiyası (tək fayl)
├── links/product-brand.ts
├── subscribers/brand-created.ts
└── admin/
    ├── lib/sdk.ts                Admin üçün JS SDK (artıq var)
    └── routes/brands/page.tsx
integration-tests/
├── helpers/admin-headers.ts      Testlərdə admin auth (artıq var)
└── http/admin-brands.spec.ts
```

## 3. Adlandırma

| Nə | Format | Nümunə |
| --- | --- | --- |
| Modul qovluğu və adı | snake_case, tək | `brand`, `gift_card` |
| Modul sabiti | `<DOMAIN>_MODULE` | `BRAND_MODULE = "brand"` |
| Service sinfi | `<Domain>ModuleService` | `BrandModuleService` |
| Model | Faylı kebab-case tək, `model.define("<snake_case>")`, export PascalCase | `models/brand.ts`, `Brand` |
| ID prefiksi | Modelin qısa adı | `model.id({ prefix: "brand" })` → `brand_01H...` |
| Step | Fayl `steps/<verb>-<entity>.ts`, ID fayl adı ilə eyni (lint yoxlayır), export `<verb><Entity>Step` | `create-brand`, `createBrandStep` |
| Workflow | Fayl `<verb>-<entity>.ts`, ID `<verb>-<entity>`, export `<verb><Entity>Workflow` | `create-brand`, `createBrandWorkflow` |
| Event | `<entity>.<past-tense>` | `brand.created`, `brand.updated`, `brand.deleted` |
| Route qovluğu | Cəm, kebab-case | `api/admin/brands`, `api/store/gift-cards` |
| Zod sxemi | `<Admin\|Store><Verb><Entity>`, tipi `...Type` | `AdminCreateBrand`, `AdminCreateBrandType` |
| Subscriber faylı | `<entity>-<event>.ts` | `brand-created.ts` |
| Link faylı | `<modul-a>-<modul-b>.ts` | `product-brand.ts` |
| DB sütunları | snake_case | `is_active`, `image_url` |

## 4. Qaydalar

**Modul**
- Modul yalnız öz modellərini bilir. Başqa modulu import etmir, başqa modulun cədvəlinə sorğu yazmır.
- Service-ə öz metodunuzu yalnız modulun daxili məntiqi üçün əlavə edin. Bir neçə modulu birləşdirən məntiq workflow-a gedir.
- Model dəyişdisə: `pnpm exec medusa db:generate <modul>`. Mövcud migration faylı redaktə olunmur.

**Workflow**
- Hər yazma əməliyyatı workflow-dur, route və ya subscriber yalnız onu çağırır.
- Hər step bir iş görür və **kompensasiyası olur**: create → sil, update → əvvəlki dəyəri bərpa et, delete → `softDelete` + `restore`.
- Workflow funksiyası yalnız təsvirdir: içində `if`, `await`, `try`, dövr, `new Date()` olmur (lint yoxlayır). Şərt üçün `when()`, dəyər hesablamaq üçün `transform()`.
- Event workflow-un sonunda `emitEventStep` ilə göndərilir, service-dən yox.
- Medusa-nın öz data-sını (məhsul, sifariş...) dəyişmək üçün `core-flows` istifadə olunur, öz step-inizdə həmin modulun service-i çağırılmır.

**Route**
- Route nazikdir: `req.validatedBody` / `req.queryConfig` → workflow və ya `query.graph` → cavab. Route-da biznes məntiqi, `if` zəncirləri, hesablama olmur.
- Hər `POST` body-si və hər list `GET`-in query-si `middlewares.ts`-də zod ilə validasiya olunur. Validasiyasız route olmur.
- Oxuma `query.graph` ilə edilir, yazma isə yalnız workflow ilə (lint service mutasiyasını route-da qadağan edir).
- Cavab forması sabitdir:
  - list: `{ brands, count, offset, limit }`
  - bir obyekt: `{ brand }`
  - silmə: `{ id, object: "brand", deleted: true }`
- Tapılmayanda: `throw new MedusaError(MedusaError.Types.NOT_FOUND, "...")`. Medusa onu 404-ə çevirir. Status kodunu əl ilə yazmayın.
- Update `POST /<entities>/:id` ilə edilir (Medusa-nın öz API-si kimi), `PUT`/`PATCH` istifadə olunmur.

**Ümumi**
- Import-lar `@medusajs/framework/*`-dan (`/utils`, `/http`, `/workflows-sdk`, `/types`, `/zod`), core workflow-lar `@medusajs/medusa/core-flows`-dan.
- Container-dən resolve: `ContainerRegistrationKeys.QUERY`, `Modules.PRODUCT` sabitləri, öz modulumuz üçün `BRAND_MODULE`.
- Pul məbləğləri əsas vahiddə saxlanılır (10.50 AZN = `10.5`), qəpikdə yox. Lint bunu yoxlayır.
- `console.log` yox, `ContainerRegistrationKeys.LOGGER`.

## 5. Şablonlar

Aşağıdakı kod `brand` domeni üçündür. Yeni domen üçün `brand`/`Brand`/`brands` sözlərini dəyişin, struktur eyni qalır.

### Model, service, modul

`src/modules/brand/models/brand.ts`

```ts
import { model } from "@medusajs/framework/utils"

const Brand = model.define("brand", {
  id: model.id({ prefix: "brand" }).primaryKey(),
  name: model.text().searchable(),
  handle: model.text().unique(),
  is_active: model.boolean().default(true),
})

export default Brand
```

`src/modules/brand/service.ts`

```ts
import { MedusaService } from "@medusajs/framework/utils"
import Brand from "./models/brand"

class BrandModuleService extends MedusaService({
  Brand,
}) {}

export default BrandModuleService
```

`src/modules/brand/events.ts`

```ts
export const BrandEvents = {
  CREATED: "brand.created",
  UPDATED: "brand.updated",
  DELETED: "brand.deleted",
} as const
```

`src/modules/brand/index.ts`

```ts
import { Module } from "@medusajs/framework/utils"
import BrandModuleService from "./service"

export const BRAND_MODULE = "brand"

export default Module(BRAND_MODULE, {
  service: BrandModuleService,
})
```

`medusa-config.ts` → `modules: [...redisModules, { resolve: "./src/modules/brand" }]`, sonra:

```bash
cd apps/backend
pnpm exec medusa db:generate brand
pnpm exec medusa db:migrate
```

### Step-lər

`src/workflows/brand/steps/create-brand.ts`

```ts
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { BRAND_MODULE } from "../../../modules/brand"
import BrandModuleService from "../../../modules/brand/service"

export type CreateBrandStepInput = {
  name: string
  handle: string
  is_active?: boolean
}

export const createBrandStep = createStep(
  "create-brand",
  async (input: CreateBrandStepInput, { container }) => {
    const brandService: BrandModuleService = container.resolve(BRAND_MODULE)

    const brand = await brandService.createBrands(input)

    return new StepResponse(brand, brand.id)
  },
  async (brandId, { container }) => {
    if (!brandId) {
      return
    }
    const brandService: BrandModuleService = container.resolve(BRAND_MODULE)

    await brandService.deleteBrands(brandId)
  }
)
```

`src/workflows/brand/steps/update-brand.ts`: kompensasiya əvvəlki dəyərləri bərpa edir.

```ts
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { BRAND_MODULE } from "../../../modules/brand"
import BrandModuleService from "../../../modules/brand/service"

export type UpdateBrandStepInput = {
  id: string
  name?: string
  handle?: string
  is_active?: boolean
}

export const updateBrandStep = createStep(
  "update-brand",
  async (input: UpdateBrandStepInput, { container }) => {
    const brandService: BrandModuleService = container.resolve(BRAND_MODULE)

    // retrieveBrand tapmasa NOT_FOUND atır, route 404 qaytarır
    const previous = await brandService.retrieveBrand(input.id)
    const brand = await brandService.updateBrands(input)

    return new StepResponse(brand, previous)
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }
    const brandService: BrandModuleService = container.resolve(BRAND_MODULE)

    await brandService.updateBrands({
      id: previous.id,
      name: previous.name,
      handle: previous.handle,
      is_active: previous.is_active,
    })
  }
)
```

`src/workflows/brand/steps/delete-brand.ts`: soft delete, kompensasiyası `restore`-dur.

```ts
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { BRAND_MODULE } from "../../../modules/brand"
import BrandModuleService from "../../../modules/brand/service"

export const deleteBrandStep = createStep(
  "delete-brand",
  async (id: string, { container }) => {
    const brandService: BrandModuleService = container.resolve(BRAND_MODULE)

    await brandService.retrieveBrand(id)
    await brandService.softDeleteBrands(id)

    return new StepResponse(id, id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    const brandService: BrandModuleService = container.resolve(BRAND_MODULE)

    await brandService.restoreBrands(id)
  }
)
```

### Workflow-lar

`src/workflows/brand/create-brand.ts`

```ts
import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { BrandEvents } from "../../modules/brand/events"
import { createBrandStep, CreateBrandStepInput } from "./steps/create-brand"

export const createBrandWorkflow = createWorkflow(
  "create-brand",
  (input: CreateBrandStepInput) => {
    const brand = createBrandStep(input)

    emitEventStep({
      eventName: BrandEvents.CREATED,
      data: { id: brand.id },
    })

    return new WorkflowResponse(brand)
  }
)
```

`src/workflows/brand/update-brand.ts`

```ts
import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { BrandEvents } from "../../modules/brand/events"
import { updateBrandStep, UpdateBrandStepInput } from "./steps/update-brand"

export const updateBrandWorkflow = createWorkflow(
  "update-brand",
  (input: UpdateBrandStepInput) => {
    const brand = updateBrandStep(input)

    emitEventStep({
      eventName: BrandEvents.UPDATED,
      data: { id: brand.id },
    })

    return new WorkflowResponse(brand)
  }
)
```

`src/workflows/brand/delete-brand.ts`

```ts
import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { BrandEvents } from "../../modules/brand/events"
import { deleteBrandStep } from "./steps/delete-brand"

export type DeleteBrandWorkflowInput = {
  id: string
}

export const deleteBrandWorkflow = createWorkflow(
  "delete-brand",
  (input: DeleteBrandWorkflowInput) => {
    const id = deleteBrandStep(input.id)

    emitEventStep({
      eventName: BrandEvents.DELETED,
      data: { id },
    })

    return new WorkflowResponse(id)
  }
)
```

`src/workflows/brand/index.ts`

```ts
export * from "./create-brand"
export * from "./update-brand"
export * from "./delete-brand"
```

### Admin API

`src/api/admin/brands/validators.ts`

```ts
import { z } from "@medusajs/framework/zod"
import { createFindParams } from "@medusajs/medusa/api/utils/validators"

export const AdminGetBrandsParams = createFindParams({ limit: 20, offset: 0 })
export const AdminGetBrandParams = createFindParams()

export const AdminCreateBrand = z.object({
  name: z.string().min(1),
  handle: z.string().regex(/^[a-z0-9-]+$/),
  is_active: z.boolean().optional(),
})
export type AdminCreateBrandType = z.infer<typeof AdminCreateBrand>

export const AdminUpdateBrand = AdminCreateBrand.partial()
export type AdminUpdateBrandType = z.infer<typeof AdminUpdateBrand>
```

`src/api/admin/brands/query-config.ts`

```ts
export const defaultAdminBrandFields = [
  "id",
  "name",
  "handle",
  "is_active",
  "created_at",
  "updated_at",
]

export const listBrandsQueryConfig = {
  defaults: defaultAdminBrandFields,
  isList: true,
}

export const retrieveBrandQueryConfig = {
  defaults: defaultAdminBrandFields,
  isList: false,
}
```

`src/api/admin/brands/route.ts`

```ts
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createBrandWorkflow } from "../../../workflows/brand"
import { AdminCreateBrandType } from "./validators"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data: brands, metadata } = await query.graph({
    entity: "brand",
    fields: req.queryConfig.fields,
    filters: req.filterableFields,
    pagination: req.queryConfig.pagination,
  })

  res.json({
    brands,
    count: metadata?.count,
    offset: metadata?.skip,
    limit: metadata?.take,
  })
}

export async function POST(
  req: MedusaRequest<AdminCreateBrandType>,
  res: MedusaResponse
) {
  const { result: brand } = await createBrandWorkflow(req.scope).run({
    input: req.validatedBody,
  })

  res.json({ brand })
}
```

`src/api/admin/brands/[id]/route.ts`

```ts
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import {
  deleteBrandWorkflow,
  updateBrandWorkflow,
} from "../../../../workflows/brand"
import { AdminUpdateBrandType } from "../validators"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const {
    data: [brand],
  } = await query.graph({
    entity: "brand",
    fields: req.queryConfig.fields,
    filters: { id: req.params.id },
  })

  if (!brand) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Brand with id ${req.params.id} was not found`
    )
  }

  res.json({ brand })
}

export async function POST(
  req: MedusaRequest<AdminUpdateBrandType>,
  res: MedusaResponse
) {
  const { result: brand } = await updateBrandWorkflow(req.scope).run({
    input: { id: req.params.id, ...req.validatedBody },
  })

  res.json({ brand })
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  await deleteBrandWorkflow(req.scope).run({
    input: { id: req.params.id },
  })

  res.json({ id: req.params.id, object: "brand", deleted: true })
}
```

`src/api/middlewares.ts`: hər resurs üçün bir blok, resurslar əlifba sırası ilə.

```ts
import {
  defineMiddlewares,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import {
  listBrandsQueryConfig,
  retrieveBrandQueryConfig,
} from "./admin/brands/query-config"
import {
  AdminCreateBrand,
  AdminGetBrandParams,
  AdminGetBrandsParams,
  AdminUpdateBrand,
} from "./admin/brands/validators"

export default defineMiddlewares({
  routes: [
    // ---- /admin/brands ----
    {
      matcher: "/admin/brands",
      method: ["GET"],
      middlewares: [
        validateAndTransformQuery(AdminGetBrandsParams, listBrandsQueryConfig),
      ],
    },
    {
      matcher: "/admin/brands",
      method: ["POST"],
      middlewares: [validateAndTransformBody(AdminCreateBrand)],
    },
    {
      matcher: "/admin/brands/:id",
      method: ["GET"],
      middlewares: [
        validateAndTransformQuery(
          AdminGetBrandParams,
          retrieveBrandQueryConfig
        ),
      ],
    },
    {
      matcher: "/admin/brands/:id",
      method: ["POST"],
      middlewares: [validateAndTransformBody(AdminUpdateBrand)],
    },
    // ...mövcud route-lar
  ],
})
```

### Store API

Admin API ilə eyni struktur. Fərqləri:
- Store cavabına yalnız müştəriyə lazım olan sahələr düşür.
- Filtrdə gizli data olmur (`is_active: true`).
- Publishable key-i Medusa özü yoxlayır.

`src/api/store/brands/validators.ts`

```ts
import { createFindParams } from "@medusajs/medusa/api/utils/validators"

export const StoreGetBrandsParams = createFindParams({ limit: 50, offset: 0 })
```

`src/api/store/brands/query-config.ts`

```ts
export const defaultStoreBrandFields = ["id", "name", "handle"]

export const listStoreBrandsQueryConfig = {
  defaults: defaultStoreBrandFields,
  isList: true,
}
```

`src/api/store/brands/route.ts`

```ts
import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data: brands, metadata } = await query.graph({
    entity: "brand",
    fields: req.queryConfig.fields,
    filters: { ...req.filterableFields, is_active: true },
    pagination: req.queryConfig.pagination,
  })

  res.json({
    brands,
    count: metadata?.count,
    offset: metadata?.skip,
    limit: metadata?.take,
  })
}
```

`middlewares.ts`-də:

```ts
{
  matcher: "/store/brands",
  method: ["GET"],
  middlewares: [
    validateAndTransformQuery(
      StoreGetBrandsParams,
      listStoreBrandsQueryConfig
    ),
  ],
},
```

### Link

`src/links/product-brand.ts`: bir məhsulun bir brendi, bir brendin çox məhsulu.

```ts
import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"
import BrandModule from "../modules/brand"

export default defineLink(
  { linkable: ProductModule.linkable.product, isList: true },
  BrandModule.linkable.brand
)
```

Sonra `pnpm exec medusa db:migrate`. Store-un hazır məhsul route-larında `brand.*` sahəsini görmək üçün `middlewares.ts`-də `allowFields` lazımdır (GUIDE §5).

### Subscriber

`src/subscribers/brand-created.ts`

```ts
import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { BrandEvents } from "../modules/brand/events"

export default async function brandCreatedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  logger.info(`Brand created: ${data.id}`)
}

export const config: SubscriberConfig = {
  event: BrandEvents.CREATED,
}
```

Subscriber yan təsir üçündür: email, xarici sistem, kəşin yenilənməsi. Data dəyişirsə, workflow çağırır.

### Admin səhifəsi

Sorğular `src/admin/lib/sdk.ts` (artıq var) və `@tanstack/react-query` ilə göndərilir. Komponentlər `@medusajs/ui`-dən gəlir. Admin-də öz rənglərimiz istifadə olunmur, Medusa admin dizaynı saxlanılır.

`src/admin/routes/brands/page.tsx`

```tsx
import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Table } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { sdk } from "../../lib/sdk"

type Brand = {
  id: string
  name: string
  handle: string
  is_active: boolean
}

type BrandsResponse = {
  brands: Brand[]
  count: number
  offset: number
  limit: number
}

const BrandsPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["brands"],
    queryFn: () => sdk.client.fetch<BrandsResponse>("/admin/brands"),
  })

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h1">Brendlər</Heading>
      </div>
      {isLoading ? null : (
        <Table>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>Ad</Table.HeaderCell>
              <Table.HeaderCell>Handle</Table.HeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {data?.brands.map((brand) => (
              <Table.Row key={brand.id}>
                <Table.Cell>{brand.name}</Table.Cell>
                <Table.Cell>{brand.handle}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Brendlər",
})

export default BrandsPage
```

Yazma əməliyyatı üçün `useMutation`, uğurdan sonra `queryClient.invalidateQueries({ queryKey: ["brands"] })`.

## 6. Testlər

Hər domen üçün minimum:

| Nə | Test | Fayl |
| --- | --- | --- |
| Modul | Service metodları, xüsusən öz yazdığınız metodlar | `src/modules/<domain>/__tests__/service.spec.ts` |
| Admin/store endpoint | Uğurlu axın + yanlış input (400) + tapılmayan (404) | `integration-tests/http/<admin\|store>-<entities>.spec.ts` |
| Saf funksiya (hesablama, format) | Unit test | `src/**/__tests__/<name>.unit.spec.ts` |

`src/modules/brand/__tests__/service.spec.ts`

```ts
import { moduleIntegrationTestRunner } from "@medusajs/test-utils"
import { BRAND_MODULE } from ".."
import Brand from "../models/brand"
import BrandModuleService from "../service"

jest.setTimeout(60 * 1000)

moduleIntegrationTestRunner<BrandModuleService>({
  moduleName: BRAND_MODULE,
  moduleModels: [Brand],
  resolve: "./src/modules/brand",
  testSuite: ({ service }) => {
    describe("BrandModuleService", () => {
      it("creates a brand with a prefixed id", async () => {
        const brand = await service.createBrands({
          name: "Acme",
          handle: "acme",
        })

        expect(brand.id).toMatch(/^brand_/)
        expect(brand.is_active).toBe(true)
      })
    })
  },
})
```

`integration-tests/http/admin-brands.spec.ts`: admin auth üçün `adminHeaders` köməkçisi (artıq var) secret API key yaradır.

```ts
import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { adminHeaders } from "../helpers/admin-headers"

jest.setTimeout(60 * 1000)

medusaIntegrationTestRunner({
  testSuite: ({ api, getContainer }) => {
    describe("/admin/brands", () => {
      let headers: Record<string, string>

      beforeEach(async () => {
        headers = await adminHeaders(getContainer())
      })

      it("creates, updates, lists and deletes a brand", async () => {
        const created = await api.post(
          "/admin/brands",
          { name: "Acme", handle: "acme" },
          { headers }
        )
        expect(created.status).toEqual(200)
        const id = created.data.brand.id

        const updated = await api.post(
          `/admin/brands/${id}`,
          { name: "Acme Inc" },
          { headers }
        )
        expect(updated.data.brand.name).toEqual("Acme Inc")

        const list = await api.get("/admin/brands", { headers })
        expect(list.data.count).toEqual(1)

        const deleted = await api.delete(`/admin/brands/${id}`, { headers })
        expect(deleted.data).toEqual({ id, object: "brand", deleted: true })
      })

      it("rejects an invalid body with 400", async () => {
        const error = await api
          .post("/admin/brands", { name: "" }, { headers })
          .catch((e: unknown) => e)

        expect(error).toMatchObject({ response: { status: 400 } })
      })

      it("returns 404 for an unknown brand", async () => {
        const error = await api
          .get("/admin/brands/brand_missing", { headers })
          .catch((e: unknown) => e)

        expect(error).toMatchObject({ response: { status: 404 } })
      })
    })
  },
})
```

## 7. PR-dan əvvəl yoxlama siyahısı

- [ ] Fayllar §2-dəki yerlərdə, adlar §3-dəki formatdadır
- [ ] Yazma əməliyyatı workflow-dadır, hər step-in kompensasiyası var
- [ ] Hər yeni route-un validasiyası `middlewares.ts`-dədir
- [ ] Cavab forması §4-ə uyğundur
- [ ] Model dəyişibsə, migration yaradılıb və commit olunub
- [ ] Event-lər `events.ts`-dədir, string kimi təkrar yazılmayıb
- [ ] §6-dakı testlər yazılıb və `pnpm run test:*` keçir
- [ ] `pnpm lint`, `pnpm typecheck` keçir
