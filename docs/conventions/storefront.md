# Storefront kod qaydaları

`apps/storefront`-də hər yeni kod bu sənədin strukturuna və şablonlarına uyğun yazılır. Başqa yol seçmək lazımdırsa, əvvəlcə bu sənədi dəyişin (PR ilə, səbəbi ilə), sonra kodu.

Ümumi izah üçün [GUIDE.md §8](../GUIDE.md#8-storefront), rənglər və şriftlər üçün [design.md](../design.md). Şablonlar tsc və lint-dən keçir.

**Lint ilə məcburi olan qaydalar** (`eslint.config.mjs`). Bunları pozan kod commit olunmur:
- `src/modules/**` və `page.tsx`/`layout.tsx` fayllarından `@lib/config` (SDK) import edilmir.
- Class-larda `bg-[#...]` kimi ixtiyari hex rəng yazılmır.
- `../../` kimi dərin nisbi import yazılmır, `@lib/*` və `@modules/*` alias-ları istifadə olunur.

## 1. Qatlar

```text
app/[countryCode]/(main)/<route>/page.tsx   Route: params → data → template. Məntiq yox.
        │
        ▼
modules/<feature>/templates/index.tsx       Səhifənin kompozisiyası (server component)
        │
        ▼
modules/<feature>/components/<name>/        UI parçaları (server; interaktivdirsə client)
        │
lib/data/<resource>.ts                      Backend-ə BÜTÜN sorğular ("use server")
lib/util/<name>.ts                          Saf funksiyalar (format, hesablama)
lib/hooks/use-<name>.tsx                    Client hook-ları
```

Asılılıq yalnız aşağıya doğrudur: `app` → `modules` → `lib`. `lib` heç vaxt `modules`-u import etmir.

## 2. Dəyişiklik növü → fayllar

| Nə edirsiniz | Fayllar |
| --- | --- |
| Yeni səhifə | `lib/data/<resource>.ts` (lazımdırsa) → `modules/<feature>/templates/index.tsx` → `app/[countryCode]/(main)/<route>/page.tsx` |
| Ana səhifəyə blok | `modules/home/components/<blok>/index.tsx` → `app/[countryCode]/(main)/page.tsx`-də yerləşdirmə ([design.md](../design.md) sırası) |
| Mövcud səhifəyə yeni hissə | `modules/<feature>/components/<name>/index.tsx` → həmin feature-in template-i |
| Backend-dən yeni data | `lib/data/<resource>.ts`-də funksiya (yoxdursa, yeni fayl) |
| Forma, düymə, səbətə əlavə (yazma) | `lib/data/<resource>.ts`-də server action → client komponent onu çağırır |
| Bir neçə feature-də işlənən UI | `modules/common/components/<name>/` |
| Formatlama/hesablama | `lib/util/<name>.ts` (+ unit test ehtiyacı varsa) |

## 3. Struktur və adlandırma

| Nə | Format | Nümunə |
| --- | --- | --- |
| Feature qovluğu | kebab-case, domen adı | `modules/brands/` |
| Komponent | `components/<kebab-name>/index.tsx`, `const BrandCard`, `export default BrandCard` | `components/brand-card/index.tsx` |
| Template | `templates/index.tsx` (əsas), əlavələr `templates/<name>/index.tsx` | `modules/brands/templates/index.tsx` |
| Props tipi | Komponentin üstündə `type <Name>Props = {...}` | `type BrandCardProps` |
| Data faylı | `lib/data/<resource-plural>.ts` | `lib/data/brands.ts` |
| Data funksiyası | Oxuma: `list<Xs>` / `retrieve<X>` / `get<X>By<Y>`. Yazma: `<verb><X>` | `listBrands`, `getBrandByHandle`, `subscribeToNewsletter` |
| Hook | `lib/hooks/use-<name>.tsx`, `export const use<Name>` | `use-toggle-state.tsx` |
| Kəş tag-ı | Resurs adı (cəm) | `"brands"` |

Bir komponentin köməkçi faylları (alt komponent, tip) onun qovluğunda qalır. Komponent başqa feature-də də lazım olanda `modules/common/`-a köçürülür.

## 4. Qaydalar

**Data**
- Backend-ə sorğu yalnız `lib/data/` funksiyalarında edilir. Fayl `"use server"` ilə başlayır və `sdk.client.fetch` istifadə edir. Komponentdə `fetch`, `sdk`, `process.env.NEXT_PUBLIC_MEDUSA_*` olmur.
- Oxuma funksiyası `getCacheOptions("<resource>")` + `cache: "force-cache"` ilə kəşlənir.
- Yazma funksiyası (server action) uğurdan sonra `revalidateTag(await getCacheTag("<resource>"), { expire: 0 })` edir, xətanı `.catch(medusaError)` ilə istifadəçiyə uyğun mesaja çevirir.
- Tiplər Medusa resursları üçün `HttpTypes.Store*`-dan (`@medusajs/types`) gəlir. Öz endpoint-lərimiz üçün tip data faylında təyin olunur və export edilir.

**Komponentlər**
- Defolt olaraq server component. `"use client"` yalnız state, effekt, event handler və ya brauzer API-si lazım olan **ən kiçik** komponentə yazılır, template-ə və səhifəyə yox.
- Client komponent data-nı props ilə alır. Yazma əməliyyatı üçün `lib/data`-dakı server action-u çağırır. Oxuma üçün `useEffect` + server action yalnız data istifadəçi hərəkətindən asılıdırsa (filtr, axtarış).
- Daxili linklər `LocalizedClientLink` ilə (`@modules/common/components/localized-client-link`): ölkə kodunu URL-də saxlayır. `next/link`-i birbaşa istifadə etmək olmaz.
- Şəkillər `next/image` ilə. Məhsul şəkilləri üçün hazır `Thumbnail` var (`@modules/products/components/thumbnail`).
- UI primitivləri (`Button`, `Heading`, `Text`, `Container`, `Badge`, `clx`) `@modules/common/components/ui`-dən gəlir. Eyni şeyi yenidən yazmayın.
- Şərti class-lar `clx(...)` ilə yazılır, string birləşdirmə ilə yox.

**Stil**
- Rəng, kölgə, radius və şrift yalnız tokenlərdən: `brand-*`, `grey-*`, `ui-*`, `shadow-card`, `rounded-brand`, `font-display`. Lint hex-i tutur.
- Mobile-first: əsas class-lar mobil üçündür, böyük ekran `small:` (1024px) və `medium:` (1280px) prefiksləri ilə.
- Inline `style={{...}}` yalnız dinamik dəyər üçün (məs. progress bar faizi).

**Mətn və dil**
- UI mətnləri Azərbaycan dilindədir və hələlik birbaşa komponentdə yazılır (i18n qurulmayıb).
- `page.tsx` `metadata` və ya `generateMetadata` export edir: başlıq və təsvir Azərbaycan dilində.

**Səhifə**
- `params` və `searchParams` Promise-dir (Next 16): `await props.params`.
- Data tapılmayanda `notFound()`.
- Uzun yüklənən hissə `<Suspense fallback={<Skeleton... />}>` ilə əhatə olunur. Skeleton-lar `modules/skeletons/`-dadır.

## 5. Şablonlar

Nümunə feature: brendlər səhifəsi (`/brands`). Backend tərəfi [backend.md](backend.md)-dəki `brand` domenidir.

### Data

`src/lib/data/brands.ts`: bir resursun bütün funksiyaları, yəni oxuma və yazma, bir faylda olur.

```ts
"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { revalidateTag } from "next/cache"
import { getAuthHeaders, getCacheOptions, getCacheTag } from "./cookies"

export type StoreBrand = {
  id: string
  name: string
  handle: string
}

// Oxuma: kəşlənir, tag resursun adıdır
export const listBrands = async (): Promise<StoreBrand[]> => {
  const next = {
    ...(await getCacheOptions("brands")),
  }

  return sdk.client
    .fetch<{ brands: StoreBrand[] }>("/store/brands", {
      query: { limit: 100 },
      next,
      cache: "force-cache",
    })
    .then(({ brands }) => brands)
}

// Yazma (server action): uğurdan sonra kəş tag-ı yenilənir
export const followBrand = async (brandId: string) => {
  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.client
    .fetch(`/store/brands/${brandId}/follow`, { method: "POST", headers })
    .then(async () => {
      revalidateTag(await getCacheTag("brands"), { expire: 0 })
    })
    .catch(medusaError)
}
```

### Səhifə

`src/app/[countryCode]/(main)/brands/page.tsx`

```tsx
import { Metadata } from "next"

import { listBrands } from "@lib/data/brands"
import BrandsTemplate from "@modules/brands/templates"

export const metadata: Metadata = {
  title: "Brendlər",
  description: "Mağazadakı bütün brendlər",
}

export default async function BrandsPage() {
  const brands = await listBrands()

  return <BrandsTemplate brands={brands} />
}
```

### Template

`src/modules/brands/templates/index.tsx`

```tsx
import { StoreBrand } from "@lib/data/brands"
import { Heading } from "@modules/common/components/ui"
import BrandCard from "@modules/brands/components/brand-card"

type BrandsTemplateProps = {
  brands: StoreBrand[]
}

const BrandsTemplate = ({ brands }: BrandsTemplateProps) => {
  return (
    <div className="content-container py-6 small:py-12">
      <Heading level="h1" className="font-display text-2xl text-brand-navy">
        Brendlər
      </Heading>
      {brands.length === 0 ? (
        <p className="mt-6 text-brand-muted">Hələ brend yoxdur.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 small:grid-cols-4">
          {brands.map((brand) => (
            <li key={brand.id}>
              <BrandCard brand={brand} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default BrandsTemplate
```

### Server komponent

`src/modules/brands/components/brand-card/index.tsx`

```tsx
import { StoreBrand } from "@lib/data/brands"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type BrandCardProps = {
  brand: StoreBrand
}

const BrandCard = ({ brand }: BrandCardProps) => {
  return (
    <LocalizedClientLink
      href={`/brands/${brand.handle}`}
      className="block rounded-brand bg-white p-4 shadow-card transition-shadow hover:shadow-dropdown"
    >
      <span className="font-display text-brand-navy">{brand.name}</span>
    </LocalizedClientLink>
  )
}

export default BrandCard
```

### Client komponent

`src/modules/brands/components/follow-button/index.tsx`: state + server action.

```tsx
"use client"

import { useState, useTransition } from "react"

import { followBrand } from "@lib/data/brands"
import { Button, clx } from "@modules/common/components/ui"

type FollowButtonProps = {
  brandId: string
}

const FollowButton = ({ brandId }: FollowButtonProps) => {
  const [isFollowing, setIsFollowing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const onClick = () => {
    startTransition(async () => {
      try {
        await followBrand(brandId)
        setIsFollowing(true)
        setError(null)
      } catch (e) {
        setError(e instanceof Error ? e.message : "Xəta baş verdi")
      }
    })
  }

  return (
    <div>
      <Button
        onClick={onClick}
        isLoading={isPending}
        disabled={isFollowing}
        className={clx(
          "rounded-brand",
          isFollowing ? "bg-brand-sky-light text-brand-navy" : "bg-brand-yellow"
        )}
      >
        {isFollowing ? "İzləyirsiniz" : "İzlə"}
      </Button>
      {error && (
        <p className="mt-2 text-small-regular text-brand-red">{error}</p>
      )}
    </div>
  )
}

export default FollowButton
```

## 6. PR-dan əvvəl yoxlama siyahısı

- [ ] Fayllar §2-§3-dəki yerlərdə və adlardadır
- [ ] Backend sorğusu yalnız `lib/data`-dadır, yazmadan sonra kəş tag-ı yenilənir
- [ ] `"use client"` yalnız lazım olan kiçik komponentdədir
- [ ] Rənglər tokenlərdəndir, mətnlər Azərbaycan dilindədir
- [ ] Daxili linklər `LocalizedClientLink` ilədir
- [ ] Mobil (375px) və desktop (1440px) görünüşü yoxlanılıb, PR-da ekran şəkli var
- [ ] `pnpm lint`, `pnpm typecheck` keçir
