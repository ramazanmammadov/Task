# Dizayn sistemi

Tokenlər referans saytın (OpenCart + Journal 3 mövzusu) CSS fayllarından çıxarılıb. Mənbə: `apps/storefront/tailwind.config.js` → `theme.extend`. Token dəyişəndə həm konfiqi, həm bu faylı yeniləyin.

## Rənglər

| Token (Tailwind) | Hex | İstifadə |
| --- | --- | --- |
| `brand-navy` | `#233851` | Əsas rəng: header, footer, başlıqlar, ikinci dərəcəli düymələr |
| `brand-yellow` | `#FEE15B` | Əsas CTA ("Səbətə at"), aktiv tab |
| `brand-yellow-dark` | `#C4AE48` | Sarı düymənin hover/aktiv halı |
| `brand-red` | `#E8284D` | Endirim etiketi (`-20%`), xəta |
| `brand-orange` | `#F85639` | Aksiya vurğusu, geri sayım |
| `brand-sky` | `#8FD2EE` | Dekorativ vurğu, ikonlar |
| `brand-sky-light` | `#E1EEFA` | Blok fonları, banner fonu |
| `brand-soft` | `#F7F9FF` | Səhifə bölmələrinin açıq fonu |
| `brand-muted` | `#696973` | İkinci dərəcəli mətn (kateqoriya, köhnə qiymət) |

Neytral boz tonlar Medusa preset-indən gəlir (`grey-5` … `grey-90`).

## Tipoqrafiya

- `font-sans`: **Overpass**, əsas mətn, düymələr, menyu.
- `font-display`: **Montserrat**, böyük başlıqlar, slayder mətnləri.

Şriftlər `next/font/google` ilə `latin` və `latin-ext` subset-lərində yüklənir; `latin-ext` Azərbaycan hərfləri (ə, ğ, ı, ö, ş, ü, ç) üçün lazımdır.

## Kölgə və künclər

| Token | Dəyər | İstifadə |
| --- | --- | --- |
| `shadow-card` | `0 5px 35px -5px rgba(0,0,0,.07)` | Məhsul kartı, bloklar |
| `shadow-dropdown` | `0 15px 90px -10px rgba(0,0,0,.2)` | Mega menyu, dropdown, mini səbət |
| `rounded-brand` | `3px` | Düymə, input, kart |

## Ana səhifənin blokları

Referans saytda ana səhifə ardıcıl bloklardan ibarətdir. Bu bloklar sırası ilə gələcək işin siyahısıdır:

1. Üst panel (əlaqə, dil/valyuta) və header (logo, axtarış, səbət)
2. Kateqoriya mega menyusu
3. Slayder (banner karuseli)
4. Info blokları (çatdırılma, zəmanət, ödəniş və s. ikon + mətn)
5. Məhsul tabları: "Yeni", "Ən çox satılan", "Endirimdə"
6. Günün təklifi (geri sayım ilə)
7. Tablı məzmun blokları
8. Abunə (newsletter) formu
9. Footer: link menyuları

Hər blok `apps/storefront/src/modules/home/components/<blok-adı>/` altında ayrıca komponent olmalıdır. Admin paneldən idarə olunacaqsa, onun məzmunu backend-də ayrıca modulda saxlanılır (bax: ADR-0001, "Növbəti addımlar").
