# Graph Report - temp  (2026-11-27)

## Corpus Check
- 336 files · ~72,128 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 7, .template 2, .example 1)

## Summary
- 1868 nodes · 4935 edges · 124 communities (79 shown, 45 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.87)
- Token cost: 295,740 input · 0 output

## Community Hubs (Navigation)
- Cart & Customer Data
- Agent Checkout Protocols (UCP/MCP)
- Product Search UI
- Cart Dropdown & Locale Links
- Account Nav & Icons
- Discount & Transfer Forms
- Dev Setup/Check Scripts
- Account Profile Forms
- Product Listing & Refinements
- Checkout Shipping & Payment Steps
- Shared React Form Inputs
- Storefront Dev Dependencies
- Region Store Policies Seed
- Nav Menu & Locale Selectors
- Docker Postgres & Redis
- Backend TS Config
- Storefront TS Config
- Address Selection
- Account Pages Routing
- Storefront Runtime Dependencies
- Root Tooling (husky, eslint)
- Cart & Checkout Summary
- Login & Register
- Product Actions
- Backend Medusa Dependencies
- Backend Test Dependencies
- Payment Wrappers (Stripe)
- Line Items Table
- Product Page SEO & Stock
- Stack ADR & Open Decisions
- Modal & Drawer UI
- Custom Modules & Links Docs
- Project Rules (CLAUDE.md)
- Search Product Document
- Turbo Task Graph
- Agent Guidance (AGENTS.md)
- Demo Product Seed
- Admin TS Config
- Payment Buttons (Adyen)
- Contact & Legal Pages
- Homepage & Footer
- Shipping/Returns Policy Pages
- API Routes & Jobs Docs
- Search Pricing Fields
- Root Scripts
- Loading Skeletons
- Product Template
- Order Confirmation Templates
- Storefront Brand Template
- ESLint Configs
- Order Transfer Pages
- Sitemap & Robots
- Brand Admin Workflows
- Address Edit Modals
- Storefront Package Manifest
- Region & Related Products
- Adyen Payment Integration
- Backend Package Manifest
- Not-Found & Interactive Links
- pnpm Workspace Policy
- Per-App Agent Docs
- Root Layout & Env
- Backend Scripts
- Backend Architecture (GUIDE)
- Brand Store Route & Links
- Brand Module & Steps
- Admin Widget i18n
- Twitter Card Image
- Storefront Env Checks
- Search Page
- Open Graph Image
- Search Product ID Resolver
- Product Image Gallery
- Storefront Scripts
- Account Verification
- DTC Starter Overview
- Category Page
- Onboarding & Commit Workflow
- Workflow Basics Docs
- Global Not-Found
- Backend Conventions Core
- Production Deploy Plan
- Jest Config
- Tailwind Config
- Lint-Staged Config
- Prettier Config
- Dependency: @medusajs/dashboard
- Dependency: @medusajs/js-sdk
- Dependency: @medusajs/medusa
- Dependency: react-dom
- Dependency: @swc/core
- Dependency: @types/jest
- Dependency: @types/node
- Dependency: typescript
- Dependency: @medusajs/icons
- Dependency: @medusajs/js-sdk
- Dependency: @medusajs/ui-preset
- Dependency: next
- Dependency: pg
- Dependency: react-country-flag
- Dependency: react-dom
- Dependency: server-only
- Dependency: @stripe/stripe-js
- Dependency: postcss
- Dependency: @types/pg
- Dependency: @types/react-instantsearch-dom
- Medusa Docs Sources
- MCP Server Config
- Admin API
- pnpm allowBuilds
- Express 5 Route Syntax

## God Nodes (most connected - your core abstractions)
1. `Text` - 76 edges
2. `LocalizedClientLink()` - 48 edges
3. `Button` - 47 edges
4. `Heading` - 45 edges
5. `getAuthHeaders()` - 42 edges
6. `convertToLocale()` - 37 edges
7. `getCacheOptions()` - 33 edges
8. `getRegion()` - 26 edges
9. `Input` - 26 edges
10. `getCacheTag()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Next.js agent rules (breaking-changes notice)` --semantically_similar_to--> `Medusa package AGENTS.md docs (node_modules)`  [INFERRED] [semantically similar]
  apps/storefront/AGENTS.md → AGENTS.md
- `API Route (route.ts, exported HTTP-method handlers)` --implements--> `File-based backend routing`  [INFERRED]
  apps/backend/src/api/README.md → AGENTS.md
- `Workflow (series of queries and actions)` --conceptually_related_to--> `Business logic belongs in workflows`  [INFERRED]
  apps/backend/src/workflows/README.md → AGENTS.md
- `lib/data server data layer` --semantically_similar_to--> `Thin Route Rule`  [INFERRED] [semantically similar]
  docs/conventions/storefront.md → docs/GUIDE.md
- `followBrand server action` --calls--> `Store API (/store/*)`  [AMBIGUOUS]
  docs/conventions/storefront.md → docs/GUIDE.md

## Import Cycles
- 2-file cycle: `apps/storefront/src/modules/account/components/login/index.tsx -> apps/storefront/src/modules/account/templates/login-template.tsx -> apps/storefront/src/modules/account/components/login/index.tsx`
- 2-file cycle: `apps/storefront/src/modules/account/components/register/index.tsx -> apps/storefront/src/modules/account/templates/login-template.tsx -> apps/storefront/src/modules/account/components/register/index.tsx`
- 3-file cycle: `apps/storefront/src/lib/config.ts -> apps/storefront/src/lib/util/get-locale-header.ts -> apps/storefront/src/lib/data/locale-actions.ts -> apps/storefront/src/lib/config.ts`

## Hyperedges (group relationships)
- **Brand CRUD workflow pattern (step + compensation + event)** — docs_conventions_backend_createbrandworkflow, docs_conventions_backend_updatebrandworkflow, docs_conventions_backend_deletebrandworkflow, docs_conventions_backend_createbrandstep, docs_conventions_backend_updatebrandstep, docs_conventions_backend_deletebrandstep, docs_conventions_backend_emiteventstep, docs_conventions_backend_brandevents [EXTRACTED 1.00]
- **Storefront brands feature across app/modules/lib layers** — docs_conventions_storefront_brandspage, docs_conventions_storefront_brandstemplate, docs_conventions_storefront_brandcard, docs_conventions_storefront_followbutton, docs_conventions_storefront_listbrands, docs_conventions_storefront_followbrand [EXTRACTED 1.00]
- **Production deploy readiness plan** — docs_guide_server_worker_mode, docs_guide_file_s3_r2, docs_guide_redis, docs_adr_0001_stack_vps_cloudflare [INFERRED 0.85]
- **Medusa backend customization primitives** — apps_backend_src_api_readme_api_route, apps_backend_src_jobs_readme_scheduled_job, apps_backend_src_subscribers_readme_subscriber, apps_backend_src_workflows_readme_workflow, apps_backend_src_modules_readme_custom_module, apps_backend_src_links_readme_module_link, apps_backend_src_admin_readme_admin_widget [INFERRED 0.85]
- **Custom module creation flow** — apps_backend_src_modules_readme_data_model, apps_backend_src_modules_readme_blogmoduleservice, apps_backend_src_modules_readme_module_definition, apps_backend_src_modules_readme_config_registration, apps_backend_src_modules_readme_migrations [EXTRACTED 1.00]
- **Agent documentation sources for Medusa** — agents_medusa_package_agents_md, agents_medusa_skills, agents_medusa_mcp_server, agents_doc_source_priority [EXTRACTED 1.00]
- **Medusa + Next.js starter branding** — apps_storefront_src_app_opengraph_image_medusa_logo, apps_storefront_src_app_opengraph_image_nextjs_logo, apps_storefront_src_app_opengraph_image_nextjs_starter_template [EXTRACTED 1.00]
- **Medusa + Next.js starter template branding elements** — apps_storefront_src_app_twitter_image_nextjs_starter_template, apps_storefront_src_app_twitter_image_medusa_logo, apps_storefront_src_app_twitter_image_nextjs_logo, apps_storefront_src_app_twitter_image_medusa_store_product_page_mockup [INFERRED 0.85]

## Communities (124 total, 45 thin omitted)

### Community 0 - "Cart & Customer Data"
Cohesion: 0.05
Nodes (77): sdk, GET(), OverviewTemplate(), addLineItem(), errorMessage(), POST(), resolveVariantId(), Cart() (+69 more)

### Community 1 - "Agent Checkout Protocols (UCP/MCP)"
Cohesion: 0.05
Nodes (92): decodeItemId(), GET(), NO_STORE, parseItems(), textResponse(), POST(), Context, DELETE() (+84 more)

### Community 2 - "Product Search UI"
Cohesion: 0.06
Nodes (39): StorePage(), useSearchSettled(), indexedCurrency(), priceAttribute(), PriceField, PRODUCT_INDEX_NAME, SEARCH_PRICE_CURRENCIES, searchClient (+31 more)

### Community 3 - "Cart Dropdown & Locale Links"
Cohesion: 0.07
Nodes (44): getPercentageDiff(), getPricesForVariant(), getProductPrice(), VariantWithPrice, isArray(), isEmpty(), isObject(), convertToLocale() (+36 more)

### Community 4 - "Account Nav & Icons"
Cohesion: 0.06
Nodes (34): CheckoutLayout(), AccountPageLayout(), adyenInfo, medusaPaymentsInfo, noDivisionCurrencies, paymentInfoMap, AccountNav(), AccountNavLink() (+26 more)

### Community 5 - "Discount & Transfer Forms"
Cohesion: 0.05
Nodes (40): Orders(), TransferRequestForm(), DiscountCode(), DiscountCodeProps, PaymentTest(), CheckboxProps, CheckboxWithLabel(), Badge (+32 more)

### Community 6 - "Dev Setup/Check Scripts"
Cohesion: 0.12
Nodes (37): checkContainers(), checkDatabase(), checkEnvFiles(), checkInstall(), checkUrl(), fail(), main(), BACKEND_DIR (+29 more)

### Community 7 - "Account Profile Forms"
Cohesion: 0.13
Nodes (20): Divider(), metadata, Profile(), updateCustomer(), AccountInfo(), AccountInfoProps, MyInformationProps, ProfileBillingAddress() (+12 more)

### Community 8 - "Product Listing & Refinements"
Cohesion: 0.14
Nodes (22): CollectionPage(), generateMetadata(), Props, getCollectionByHandle(), listProductsWithSort(), ProductListQueryParams, OPTION_VALUE_QUERY_KEY, OptionValueIds (+14 more)

### Community 9 - "Checkout Shipping & Payment Steps"
Cohesion: 0.15
Nodes (14): PaymentContainer(), PaymentContainerProps, StripePaymentContainer(), Payment(), Review(), formatAddress(), Shipping(), ShippingProps (+6 more)

### Community 10 - "Shared React Form Inputs"
Cohesion: 0.13
Nodes (6): listFilterableProductOptions(), NativeSelectProps, NativeSelect, NativeSelectProps, OptionsPicker(), OptionsPickerProps

### Community 11 - "Storefront Dev Dependencies"
Cohesion: 0.07
Nodes (27): devDependencies, ansi-colors@^4.1.3, autoprefixer@^10.4.2, @babel/core@^7.17.5, babel-loader@^8.2.3, eslint-config-next@16.3.8, @medusajs/types@2.23.0, prettier@^2.8.8 (+19 more)

### Community 13 - "Nav Menu & Locale Selectors"
Cohesion: 0.12
Nodes (14): Locale, StateType, CountryOption, CountrySelect(), CountrySelectProps, DEFAULT_OPTION, getCountryCodeFromLocale(), getLocalizedLanguageName() (+6 more)

### Community 14 - "Docker Postgres & Redis"
Cohesion: 0.09
Nodes (25): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, name (+17 more)

### Community 15 - "Backend TS Config"
Cohesion: 0.08
Nodes (24): compilerOptions, checkJs, declaration, emitDecoratorMetadata, esModuleInterop, experimentalDecorators, forceConsistentCasingInFileNames, inlineSourceMap (+16 more)

### Community 16 - "Storefront TS Config"
Cohesion: 0.08
Nodes (24): compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx, lib (+16 more)

### Community 17 - "Address Selection"
Cohesion: 0.15
Nodes (11): Loading(), Loading(), compareAddresses(), AddressSelect(), AddressSelectProps, Addresses(), BillingAddress(), CountrySelect (+3 more)

### Community 18 - "Account Pages Routing"
Cohesion: 0.17
Nodes (12): metadata, generateMetadata(), OrderDetailPage(), Props, metadata, metadata, metadata, metadata (+4 more)

### Community 19 - "Storefront Runtime Dependencies"
Cohesion: 0.09
Nodes (23): dependencies, @adyen/adyen-web@^6.46.0, clsx@^2.1.1, @headlessui/react@^2.2.0, lodash@^4.17.21, @medusajs/instantsearch-adapter@2.23.0, qs@^6.12.1, @radix-ui/react-accordion@^1.2.3 (+15 more)

### Community 20 - "Root Tooling (husky, eslint)"
Cohesion: 0.12
Nodes (22): devDependencies, eslint@^9.39.4, husky@^9.1.7, jiti@^2.7.0, lint-staged@^17.6.2, prettier@^3.2.5, react@^19.3.1, react-dom@^19.3.1 (+14 more)

### Community 21 - "Cart & Checkout Summary"
Cohesion: 0.19
Nodes (13): Checkout(), metadata, EmptyCartMessage(), SignInPrompt(), CartTemplate(), getCheckoutStep(), Summary(), SummaryProps (+5 more)

### Community 22 - "Login & Register"
Cohesion: 0.19
Nodes (12): Login(), metadata, Login(), Props, Props, Register(), LOGIN_VIEW, REGISTER (+4 more)

### Community 23 - "Product Actions"
Cohesion: 0.19
Nodes (13): useIntersection(), CART_UPDATED_EVENT, notifyCartUpdated(), isSimpleProduct(), X(), getDefaultVariant(), optionsAsKeymap(), ProductActions() (+5 more)

### Community 24 - "Backend Medusa Dependencies"
Cohesion: 0.10
Nodes (21): dependencies, @medusajs/admin-shared@2.23.0, @medusajs/caching@2.23.0, @medusajs/cli@2.23.0, @medusajs/draft-order@2.23.0, @medusajs/framework@2.23.0, @medusajs/ui@4.3.0, react-i18next@18.0.1 (+13 more)

### Community 25 - "Backend Test Dependencies"
Cohesion: 0.10
Nodes (21): devDependencies, jest@^29.7.0, @medusajs/test-utils@2.23.0, prop-types@^15.8.1, react@^19.3.1, @swc/jest@^0.2.36, ts-node@^10.9.2, @types/react@^19.3.0 (+13 more)

### Community 26 - "Payment Wrappers (Stripe)"
Cohesion: 0.15
Nodes (13): getMedusaPaymentsAccount(), getPaymentInfo(), isMedusaPayments(), isStripeLike(), getStripePromise(), PaymentWrapper(), PaymentWrapperProps, stripePromises (+5 more)

### Community 27 - "Line Items Table"
Cohesion: 0.23
Nodes (12): Loading(), repeat(), ItemsTemplate(), ItemsTemplateProps, ItemsPreviewTemplate(), ItemsTemplateProps, Table, ItemsProps (+4 more)

### Community 28 - "Product Page SEO & Stock"
Cohesion: 0.24
Nodes (16): dynamic, ProductMetaTags(), ProductPage(), Props, revalidate, isVariantInStock(), renderProductMarkdown(), buildProductStructuredData() (+8 more)

### Community 29 - "Stack ADR & Open Decisions"
Cohesion: 0.16
Nodes (19): ADR-0001: Core technology stack, Open decision: AZN region and currency, Open decision: CI (lint + build + backend tests), Open decision: content module / headless CMS for homepage blocks, Open decision: local bank custom payment provider, Open decision: email notification provider (Resend/Brevo), pnpm workspaces + Turborepo monorepo, Reference site (OpenCart + Journal 3) (+11 more)

### Community 30 - "Modal & Drawer UI"
Cohesion: 0.13
Nodes (8): ModalContext, ModalProvider(), ModalProviderProps, useModal(), ModalProps, Title(), SearchDrawer(), SearchDrawerProps

### Community 31 - "Custom Modules & Links Docs"
Cohesion: 0.11
Nodes (13): Medusa DB commands (db:generate, db:migrate, user, exec seed), Where to Look task-location map, Module Links README, defineLink, Custom Module README, Blog module (BLOG_MODULE), BlogModuleService (MedusaService), Module registration in medusa-config.ts (+5 more)

### Community 32 - "Project Rules (CLAUDE.md)"
Cohesion: 0.13
Nodes (11): CLAUDE.md (project-specific rules), Local dev scripts (dev:setup, dev, dev:check), pnpm package manager, E-commerce shop (Medusa v2 backend + Next.js storefront, admin at /app), Post-change checks (format:check, lint, typecheck, test:unit), Shop README, backend:seed (50 demo products), docker-compose infrastructure (Postgres + Redis) (+3 more)

### Community 33 - "Search Product Document"
Cohesion: 0.12
Nodes (9): ProductOptionRow, toOptionValues(), PRODUCT_EVENTS, PRODUCT_GRAPH_FIELDS, ProductDocument, productFields, ProductRow, source (+1 more)

### Community 34 - "Turbo Task Graph"
Cohesion: 0.11
Nodes (18): dependsOn, outputs, cache, persistent, outputs, $schema, cache, dependsOn (+10 more)

### Community 35 - "Agent Guidance (AGENTS.md)"
Cohesion: 0.14
Nodes (9): AGENTS.md (Medusa DTC Starter agent rules), Backend test suites (test:unit, test:integration:modules, test:integration:http), Code style (no semicolons, double quotes, kebab-case files, snake_case DB columns), Medusa Cloud MCP server, Medusa docs MCP server, Medusa agentic skills (medusa-dev), @medusajs/core-flows, @medusajs/framework (+1 more)

### Community 36 - "Demo Product Seed"
Cohesion: 0.12
Nodes (10): ADJECTIVES, COLLECTIONS, EXTRA_OPTIONS, IMAGES, makeRandom(), MATERIALS, seedDemoProducts(), SharedOption (+2 more)

### Community 37 - "Admin TS Config"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+9 more)

### Community 38 - "Payment Buttons (Adyen)"
Cohesion: 0.20
Nodes (10): isAdyen(), isManual(), getPaymentErrorMessage(), AdyenPaymentButton(), ManualTestPaymentButton(), PaymentButton(), PaymentButtonProps, StripePaymentButton() (+2 more)

### Community 39 - "Contact & Legal Pages"
Cohesion: 0.18
Nodes (15): ContactPage(), dynamic, metadata, revalidate, dynamic, metadata, PrivacyPage(), revalidate (+7 more)

### Community 40 - "Homepage & Footer"
Cohesion: 0.24
Nodes (13): dynamic, generateMetadata(), Home(), revalidate, GET(), listCategories(), listCollections(), listRegions() (+5 more)

### Community 41 - "Shipping/Returns Policy Pages"
Cohesion: 0.20
Nodes (14): dynamic, metadata, ReturnsPage(), revalidate, dynamic, metadata, revalidate, ShippingPage() (+6 more)

### Community 42 - "API Routes & Jobs Docs"
Cohesion: 0.13
Nodes (16): Custom API Routes README, API Route (route.ts, exported HTTP-method handlers), defineMiddlewares (api/middlewares.ts, matcher), logger middleware example, Medusa container (req.scope.resolve), Path parameters ([param] directories), Custom scheduled jobs README, Scheduled job config (name, cron schedule, numberOfExecutions) (+8 more)

### Community 43 - "Search Pricing Fields"
Cohesion: 0.13
Nodes (14): loadPricing(), OnSaleFieldName, PRICE_CURRENCIES, PRICE_GRAPH_FIELDS, PriceCurrency, PricedVariant, PriceFieldName, PriceFields (+6 more)

### Community 44 - "Root Scripts"
Cohesion: 0.12
Nodes (17): scripts, backend:dev, backend:seed, build, dev, dev:check, dev:setup, format (+9 more)

### Community 45 - "Loading Skeletons"
Cohesion: 0.24
Nodes (8): Loading(), SkeletonButton(), SkeletonCartTotals(), SkeletonOrderConfirmedHeader(), SkeletonOrderInformation(), SkeletonOrderItems(), SkeletonOrderSummary(), SkeletonOrderConfirmed()

### Community 46 - "Product Template"
Cohesion: 0.23
Nodes (10): resetOnboardingState(), Container, OnboardingCta(), ProductOnboardingCta(), ProductTemplate(), ProductTemplateProps, ProductInfo(), ProductInfoProps (+2 more)

### Community 47 - "Order Confirmation Templates"
Cohesion: 0.27
Nodes (11): Help(), Items(), OrderDetails(), OrderDetailsProps, OrderSummary(), OrderSummaryProps, ShippingDetails(), OrderCompletedTemplate() (+3 more)

### Community 48 - "Storefront Brand Template"
Cohesion: 0.13
Nodes (13): Backend naming conventions, Backend PR checklist, BrandCard, Storefront BrandsPage (/brands), BrandsTemplate, Cache tags and revalidateTag, followBrand server action, FollowButton (+5 more)

### Community 49 - "ESLint Configs"
Cohesion: 0.14
Nodes (4): NO_HEX_IN_CLASSES, RELATIVE_PARENT, @medusajs/eslint-plugin@2.23.0, @medusajs/eslint-plugin

### Community 50 - "Order Transfer Pages"
Cohesion: 0.31
Nodes (9): TransferPage(), TransferPage(), TransferPage(), acceptTransferRequest(), declineTransferRequest(), Heading, TransferActions(), TransferStatus (+1 more)

### Community 51 - "Sitemap & Robots"
Cohesion: 0.21
Nodes (10): robots(), Entry, listAll(), Page, sitemap(), STATIC_PATHS, configuredUrl(), DEFAULT_COUNTRY_CODE (+2 more)

### Community 52 - "Brand Admin Workflows"
Cohesion: 0.20
Nodes (14): Admin brands HTTP integration test, Admin brands routes (/admin/brands, /admin/brands/:id), Admin BrandsPage (admin/routes/brands), adminHeaders test helper, Admin JS SDK (src/admin/lib/sdk.ts), brandCreatedHandler subscriber, BrandEvents, createBrandWorkflow (+6 more)

### Community 53 - "Address Edit Modals"
Cohesion: 0.27
Nodes (9): addCustomerAddress(), updateCustomerAddress(), useToggleState(), AddressBook(), AddressBookProps, AddAddress(), EditAddress(), EditAddressProps (+1 more)

### Community 54 - "Storefront Package Manifest"
Cohesion: 0.14
Nodes (13): author, instantsearch.js@4.113.0, @stripe/react-stripe-js@^5.3.0, description, eslint@^9.13.0, eslint, keywords, name (+5 more)

### Community 55 - "Region & Related Products"
Cohesion: 0.28
Nodes (10): Addresses(), GET(), HEADERS, generateMetadata(), listProducts(), getRegion(), regionMap, retrieveRegion() (+2 more)

### Community 57 - "Backend Package Manifest"
Cohesion: 0.17
Nodes (11): author, @medusajs/admin-sdk@2.23.0, description, engines, node, keywords, license, name (+3 more)

### Community 58 - "Not-Found & Interactive Links"
Cohesion: 0.26
Nodes (8): metadata, NotFound(), metadata, NotFound(), metadata, NotFound(), InteractiveLink(), InteractiveLinkProps

### Community 59 - "pnpm Workspace Policy"
Cohesion: 0.17
Nodes (11): allowBuilds, @medusajs/telemetry, msgpackr-extract, protobufjs, @swc/core, onlyBuiltDependencies, overrides, tsconfig-paths (+3 more)

### Community 60 - "Per-App Agent Docs"
Cohesion: 0.22
Nodes (6): Backend AGENTS.md, Backend pre-finish checks (lint, typecheck, section-6 tests), Backend CLAUDE.md (loads AGENTS.md + backend conventions), Storefront AGENTS.md, Storefront pre-finish checks (lint, typecheck), Storefront CLAUDE.md (loads AGENTS.md + storefront conventions)

### Community 61 - "Root Layout & Env"
Cohesion: 0.20
Nodes (4): metadata, montserrat, overpass, getBaseURL()

### Community 63 - "Backend Scripts"
Cohesion: 0.20
Nodes (10): scripts, build, dev, lint, seed, start, test:integration:http, test:integration:modules (+2 more)

### Community 64 - "Backend Architecture (GUIDE)"
Cohesion: 0.22
Nodes (6): Medusa search module (search-postgres), Admin Widget (defineWidgetConfig), Medusa v2 Backend (2.23.0), PostgreSQL 17 (:5433), Redis 7 (:6381), Product search index

### Community 65 - "Brand Store Route & Links"
Cohesion: 0.27
Nodes (10): Admin brand query config, Admin brand validators (AdminCreateBrand, AdminUpdateBrand), api/middlewares.ts (defineMiddlewares), Store brands route (/store/brands), listBrands, StoreBrand type, allowFields middleware, Link (defineLink) (+2 more)

### Community 66 - "Brand Module & Steps"
Cohesion: 0.27
Nodes (9): BRAND_MODULE (Module definition), Brand module service test, BrandModuleService, createBrandStep, deleteBrandStep, product-brand link, updateBrandStep, Module (+1 more)

### Community 67 - "Admin Widget i18n"
Cohesion: 0.28
Nodes (9): Admin Customizations Translations README, ProductWidget (translated), react-i18next, Admin translation JSON files (src/admin/i18n/json, index.ts), useTranslation hook, Admin Customizations README, Admin widget (injected React component), defineWidgetConfig (zone) (+1 more)

### Community 68 - "Twitter Card Image"
Cohesion: 0.25
Nodes (8): Medusa Logo, MEDUSA STORE Product Page Mockup (browser window), Metallic Majesty Illuminator (demo lamp product, Weekly Picks), next.medusajs.com demo URL, Next.js Logo, Medusa Next.js Starter Template (branding), Product Information / Shipping & Returns Accordion, Twitter Social Card Image (Next.js Starter Template)

### Community 69 - "Storefront Env Checks"
Cohesion: 0.29
Nodes (3): checkEnvVariables(), requiredEnvs, nextConfig

### Community 70 - "Search Page"
Cohesion: 0.39
Nodes (6): generateMetadata(), getQuery(), Props, SearchPage(), SearchForm(), SearchFormProps

### Community 71 - "Open Graph Image"
Cohesion: 0.25
Nodes (8): Uncustomized Starter Branding, Medusa Logo, Medusa Store Browser Mockup (next.medusajs.com), Metallic Majesty Illuminator (demo lamp product, Weekly Picks), Next.js Logo, Next.js Starter Template (title text), Storefront Open Graph Image, Product Page Layout (info column + image, Product Information / Shipping & Returns accordions)

### Community 72 - "Search Product ID Resolver"
Cohesion: 0.43
Nodes (4): payloadIds(), productIdsInSalesChannels(), relatedProductIds(), resolveProductIds()

### Community 73 - "Product Image Gallery"
Cohesion: 0.43
Nodes (4): ImageGallery(), ImageGalleryProps, getImagesForVariant(), VariantImageGallery()

### Community 74 - "Storefront Scripts"
Cohesion: 0.29
Nodes (7): scripts, analyze, build, dev, lint, start, typecheck

### Community 75 - "Account Verification"
Cohesion: 0.43
Nodes (5): metadata, VerifyAccountPage(), confirmEmailVerification(), VerificationState, VerifyAccount()

### Community 76 - "DTC Starter Overview"
Cohesion: 0.33
Nodes (5): Medusa DTC Starter, Turborepo workspace monorepo, Medusa starter README (backend), Medusa commerce modules, Medusa (building blocks for digital commerce)

### Community 78 - "Category Page"
Cohesion: 0.53
Nodes (5): CategoryPage(), generateMetadata(), Props, getCategoryByHandle(), CategoryTemplate()

### Community 79 - "Onboarding & Commit Workflow"
Cohesion: 0.33
Nodes (6): Conventional Commits, pnpm dev:check diagnostics, pnpm dev:setup (scripts/setup.mjs), .medusa/types generation (medusa build), Pre-commit hook (husky + lint-staged), Publishable API Key (NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY)

### Community 80 - "Workflow Basics Docs"
Cohesion: 0.40
Nodes (5): Custom Workflows README, createStep / StepResponse, createWorkflow / WorkflowResponse, helloWorldWorkflow, Workflow (series of queries and actions)

### Community 82 - "Backend Conventions Core"
Cohesion: 0.40
Nodes (3): Backend code conventions, Change type to files map, Medusa core-flows workflows

### Community 84 - "Production Deploy Plan"
Cohesion: 0.50
Nodes (4): VPS + Docker + Cloudflare hosting plan, file-s3 provider on Cloudflare R2, Scheduled Job (daily-report), Server/worker mode split (workerMode)

## Ambiguous Edges - Review These
- `Store API (/store/*)` → `followBrand server action`  [AMBIGUOUS]
  docs/conventions/storefront.md · relation: calls
- `Twitter Social Card Image (Next.js Starter Template)` → `Default starter branding not yet replaced with project brand (Azerbaijani UI, brand-* tokens)`  [AMBIGUOUS]
  apps/storefront/src/app/twitter-image.jpg · relation: rationale_for

## Knowledge Gaps
- **59 isolated node(s):** `SIGN_IN`, `REGISTER`, `Subscriber`, `Scheduled Job (daily-report)`, `Express 5 route syntax (/{*splat})` (+54 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 595 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **45 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Text` connect `Checkout Shipping & Payment Steps` to `Product Search UI`, `Cart Dropdown & Locale Links`, `Account Nav & Icons`, `Discount & Transfer Forms`, `Payment Wrappers (Stripe)`, `Homepage & Footer`, `Shared React Form Inputs`, `Nav Menu & Locale Selectors`, `Product Template`, `Order Confirmation Templates`, `Global Not-Found`, `Order Transfer Pages`, `Address Selection`, `Address Edit Modals`, `Cart & Checkout Summary`, `Not-Found & Interactive Links`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **What connects `SIGN_IN`, `REGISTER`, `Subscriber` to the rest of the system?**
  _59 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Cart & Customer Data` be split into smaller, more focused modules?**
  _Cohesion score 0.05117952818872451 - nodes in this community are weakly interconnected._
- **Why does `listRegions()` connect `Homepage & Footer` to `Cart & Customer Data`, `Agent Checkout Protocols (UCP/MCP)`, `Account Profile Forms`, `Shipping/Returns Policy Pages`, `Sitemap & Robots`, `Region & Related Products`, `Product Page SEO & Stock`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **Should `Agent Checkout Protocols (UCP/MCP)` be split into smaller, more focused modules?**
  _Cohesion score 0.05388748419721871 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Store API (/store/*)` and `followBrand server action`?**
  _Edge tagged AMBIGUOUS (relation: calls) - confidence is low._
- **What is the exact relationship between `Twitter Social Card Image (Next.js Starter Template)` and `Default starter branding not yet replaced with project brand (Azerbaijani UI, brand-* tokens)`?**
  _Edge tagged AMBIGUOUS (relation: rationale_for) - confidence is low._