# ADR-0001: Əsas texnologiya steki

- Status: qəbul edilib
- Tarix: 2026-11-27

## Kontekst

Referans sayta (OpenCart + Journal 3) bənzər, amma müasir alətlərlə qurulan onlayn mağaza lazımdır. Layihənin strukturunu bir nəfər qurur, sonra komanda davam etdirir. Başlanğıc büdcəsi aşağıdır, mağaza məntiqi standartdır (kataloq, səbət, sifariş, ödəniş).

## Qərar

| Sahə | Seçim |
| --- | --- |
| Monorepo | pnpm workspaces + Turborepo |
| Backend + admin | Medusa v2 (`2.23.0`), admin panel daxili (`/app`) |
| Storefront | Next.js (App Router) + Tailwind, Medusa-nın rəsmi starter-i əsasında |
| Verilənlər bazası | PostgreSQL 17 |
| Növbələr, kəş, kilidlər | Redis 7: event bus, workflow engine, locking, caching modulları |
| Axtarış | Medusa search modulu, Postgres provayderi (`search-postgres`) |
| Lokal infra | Docker Compose |
| Hostinq (plan) | Bir VPS + Docker, Cloudflare (CDN/SSL) |

## Səbəblər

- **Medusa, sıfırdan NestJS əvəzinə:** sifariş, ödəniş, endirim, anbar, müştəri və admin panel hazırdır. Bu, MVP müddətini təxminən yarıya endirir. Xüsusi məntiq modul, workflow və link-lərlə əlavə olunur, nüvəyə toxunmadan.
- **Modulyar monolit:** Medusa-nın özü bu pattern-dədir (modullar + workflow-lar). Bir deploy vahidi kiçik komanda üçün sadədir.
- **Meilisearch yoxdur:** ilkin planda var idi, amma Medusa 2.23-ün daxili search modulu Postgres üzərində işləyir və Meilisearch provayderi yoxdur. Əlavə servis xərci və mürəkkəblik gətirməmək üçün çıxarıldı. Kataloq böyüyüb Postgres axtarışı yetməyəndə yenidən baxılacaq.
- **Redis:** Medusa-nın in-memory modulları production üçün tövsiyə olunmur (bir neçə proses arasında event və workflow vəziyyəti itir).

## Nəticələr

- Medusa paketləri dəqiq versiyaya bağlıdır və birlikdə yenilənir.
- pnpm 11-in `minimumReleaseAge` siyasəti aktivdir: son 24 saatda çıxan versiyalar quraşdırılmır. Layihə buna görə `2.23.1` əvəzinə `2.23.0` ilə başladı.
- Storefront Medusa starter-indən gəlir. Dizayn tokenləri əlavə olunub (`docs/design.md`), komponentlərin özü hələ starter görünüşündədir.

## Növbəti addımlar (açıq qərarlar)

- Region və valyuta: seed Avropa regionu (EUR, `dk`, `de`, `fr`...) yaradıb. Hədəf ölkə/valyuta (məs. AZN) admin paneldən qurulmalı, `NEXT_PUBLIC_DEFAULT_REGION` dəyişdirilməlidir.
- Ödəniş provayderi: yerli bank inteqrasiyası custom payment provider kimi yazılacaq.
- Ana səhifə blokları üçün CMS: ayrıca backend modulu (`content`) + admin səhifəsi, ya da xarici headless CMS.
- Fayl saxlama: production-da `file-s3` provayderi (Cloudflare R2 S3-uyğundur).
- Email: notification provayderi (Resend/Brevo).
- CI: lint + build + backend testləri.
