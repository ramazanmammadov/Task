# CLAUDE.md

@AGENTS.md

Yuxarıdakı `AGENTS.md` Medusa şablonunun ümumi qaydalarıdır. Aşağıdakılar bu layihəyə xasdır və ziddiyyət olduqda üstündür.

## Layihə

E-commerce mağaza: Medusa v2 backend (`apps/backend`), Next.js storefront (`apps/storefront`), admin panel backend-in içindədir (`/app`).
Tam təlimat (quraşdırma, arxitektura, deploy): [docs/GUIDE.md](docs/GUIDE.md).

**Kod yazmazdan əvvəl** işlədiyiniz tərəfin qaydalarını oxuyun və kodu onların strukturu, adlandırması və şablonları ilə yazın: [docs/conventions/backend.md](docs/conventions/backend.md), [docs/conventions/storefront.md](docs/conventions/storefront.md). Tətbiq qovluğundakı `CLAUDE.md` onları avtomatik yükləyir. Sənəddə olmayan pattern lazımdırsa, kodu yazmadan əvvəl istifadəçiyə deyin. Sənədə uymayan kod yazmayın.
Arxitektura qərarları: [docs/adr/](docs/adr/). Dizayn sistemi: [docs/design.md](docs/design.md).

## Lokal işə salma

```bash
pnpm dev:setup                       # bir dəfə; təkrar işə salmaq təhlükəsizdir
pnpm dev                             # backend :9000, admin :9000/app, storefront :8000
pnpm dev:check                       # mühitdə problem olanda ilk addım
```

`pnpm doctor` və `pnpm setup` pnpm-in öz əmrləridir, bizim skriptlər deyil.

Dəyişiklikdən sonra yoxlama: `pnpm format:check && pnpm lint && pnpm typecheck`, backend məntiqi dəyişibsə `cd apps/backend && pnpm run test:unit`.

## Qaydalar

- **Paket menecer pnpm-dir** (`packageManager` sahəsi). Medusa paketləri eyni dəqiq versiyada saxlanılır (hazırda `2.23.0`); birini yeniləyəndə hamısını birlikdə yeniləyin.
- **pnpm `minimumReleaseAge` siyasətini söndürməyin.** Yeni çıxmış versiya bloklanırsa, bir əvvəlki versiyanı götürün və ya gözləyin.
- Yeni build skriptinə (`allowBuilds`) icazə verməzdən əvvəl paketin nə etdiyini yoxlayın.
- Pre-commit hook (lint-staged) ESLint və Prettier işlədir. `--no-verify` ilə keçməyin, xətanı düzəldin. Lint qaydasını söndürməyin.
- Biznes məntiqi workflow-larda (`apps/backend/src/workflows`), route-lar nazik qalır. Xüsusi domen məntiqi üçün öz modulunuzu `src/modules/<ad>/` altında yaradın; başqa modulun cədvəlinə birbaşa toxunmayın, `links/` istifadə edin.
- Storefront-da rəng, kölgə və şrift yalnız tokenlərdən gəlir (`brand-*`, `shadow-card`, `font-display`). Hex kodu komponentə yazmayın.
- UI mətnləri Azərbaycan dilindədir; kod, identifikatorlar və commit mesajları ingiliscə.
- Əhəmiyyətli texniki qərar (yeni servis, kitabxana, pattern) üçün `docs/adr/` altında yeni ADR yazın.
