# Progress Tracker

## Current phase

**Phase 7 — Architecture Modularization, STC Rebrand, SEO, Resilient Redis Caching & Progressive Loading (`dev` branch)** ✅ (2026-12-11)

## Done

- **Phase 7 — Codified Standards & Architecture (`AGENTS.md`, `CLAUDE.md`, `context/architecture.md`, `context/code-standards.md`, `context/ui-context.md`, `context/ai-workflow-rules.md`)**:
  - Codified **Library-First ("Build vs. Adopt for Future Scale")**, **Zero Duplication & Dead-Code Hygiene**, **DB Sole Source of Truth (zero hardcoded `DEFAULT_*` fallback data)**, **Strict Determinism (zero `Math.random()`, deterministic `orderBy` tie-breakers, FNV-1a hash TTL jitter)**, **STC Brand Identity**, and **Resilient Caching & Progressive Loading** rules across all agent context files.
- **Phase 7 — Local Docker Infrastructure & Proven Libraries (`docker-compose.yml`, `apps/backend/.dev.vars.example`, `packages/db`, `apps/web`)**:
  - Added `redis:7-alpine` (`:6379`) and `ghcr.io/hiett/serverless-redis-http` (`:8079`) alongside `postgres:17-alpine` (`:5432`) and `local-neon-http-proxy` (`:4444`) in `docker-compose.yml` for consistent multi-session local Redis + Postgres development.
  - Adopted `@upstash/ratelimit`, `@radix-ui/react-dialog`, `react-intersection-observer`, `browser-image-compression`, `vite-plugin-compression2`, and `hono/etag`.
- **Phase 7 — Backend Resilience, Compression & Progressive Storefront API (`apps/backend`, `packages/shared`)**:
  - Upgraded `apps/backend/src/lib/cache.ts` with deterministic FNV-1a TTL jitter (avalanche prevention), per-isolate `inFlight` coalescing, distributed Redis `SET NX EX` lock + owner-checked Lua `EVAL` unlock (`acquireDistributedLock` / `releaseDistributedLock`, stampede prevention), and deterministic poll backoff for lock waiters.
  - Replaced hand-rolled per-IP rate limiting in `rate-limit.ts` with `@upstash/ratelimit` (Redis-backed across isolates when Redis is configured, deterministic fixed-window fallback locally).
  - Enabled `etag({ weak: true })` (`304 Not Modified`) while relying on Cloudflare Workers / `workerd` native HTTP gzip/br compression (avoiding `hono/compress` double-compression); added deterministic `orderBy` tie-breakers and shared pure formatters (`formatInr`, `formatDate`, `formatDateTime`, `getDeliveryEstimate`) in `packages/shared`.
  - Added progressive storefront endpoints & Zod schemas: `GET /api/storefront/home?band=above|all`, `GET /api/storefront/home/sections?keys=...`, `GET /api/storefront/collections?page=&limit=`, `GET /api/storefront/categories/:slug?part=core|all` + `/secondary`, and `GET /api/storefront/products/:slug?part=core|all` + `/secondary`.
- **Phase 7 — STC Rebrand, Favicons, OpenGraph & SEO (`apps/web`, `packages/db/prisma/seed*.ts`)**:
  - Replaced all legacy `sadhna.co` brand copy, logos, CSS identifiers (`sd-*`, `sgd-*`), loading placeholders, and seed metadata with **STC** (keeping traditional Sanskrit ritual terms such as `bhairav-sadhna`, `ganesha-sadhna`, and `devi-sadhna`).
  - Added STC vector brand logos (`apps/web/public/assets/brand/stc-{lockup,emblem,emblem-line,tagline,footer-logo}.svg`), OpenGraph JPEG (`stc-og.jpg`, `1200×630`), PWA icons (`favicon.svg`, `apple-touch-icon.png`, `icon-512.png`, `site.webmanifest`), updated `robots.txt` / `index.html`, and extended `<Seo>` with full OpenGraph, Twitter summary cards, canonical URLs, and JSON-LD structured data.
  - Updated `packages/db/prisma/seed.ts`, `seed-storefront.ts`, and `seed-data.ts` (including `"cart"` `PageConfig` + `cart_empty` DB section and `upsert` `.update` blocks) and re-seeded Postgres.
- **Phase 7 — Frontend Modularization, Zero Static Fallbacks & Dead Code Removal (`apps/web`)**:
  - Removed obsolete/unused modules (`components/ui/Button/`, `components/ui/index.ts`, `features/health/`, `CollectionsPagination`, and 20 duplicated `features/incense/components/*` + `features/sgc-collection/components/*` subfolders) and consolidated catalog UI + CSS modules into `features/catalog/*` (`CatalogHero`, `CatalogFilterBar`, `CatalogMarquee`, `CatalogComparisonSection`, `CatalogGallerySection`, `CatalogReviewsSection`, `CatalogFaqSection`, `CatalogStickyBar`, `CatalogFinderSection`, `CatalogOfferBanner`, `CatalogSeeWhyModal`).
  - Built accessible shared `ModalDialog` (`@radix-ui/react-dialog`) replacing custom modal/drawer overlays across `AdminDialog`, `ReviewPhotoDialog`, `CartDrawer`, `SearchDialog`, `MobileMenuDrawer`, `BoxBuilderDialog`, `SeeWhyDialog`, and `PdpSeeWhyModal`.
  - Extracted shared hooks/utilities (`useMediaQuery`, `useScrolledPast`, `ViewportLazy`, `image-compression.ts` using `browser-image-compression`, shared `admin/utils/slug.ts`) and eliminated hardcoded storefront fallbacks across shell, headers/footers, cart empty state, landing sections, and catalog views.
- **Phase 7 — Scroll-Driven Lazy Loading, Request Compaction, Load Priority & Vite Build Optimization (`apps/web`)**:
  - Implemented `ViewportLazy` (`react-intersection-observer` with `rootMargin: "450px 0px"`–`"500px 0px"`), `StoreSectionBandSkeleton`, `React.lazy` section chunks, `useInfiniteStorefrontCollections`, split `Core` + `Secondary` TanStack queries (`useStorefrontCategoryCore`/`Secondary`, `useStorefrontProductCore`/`Secondary`), and `16 ms` home section batching (`fetchBatchedHomeSection` → `/storefront/home/sections?keys=...`).
  - Enforced LCP load priorities (`fetchPriority="high"` + `loading="eager"` reserved for above-the-fold hero & primary PDP image; `loading="lazy"` + `fetchPriority="low"` below the fold).
  - Configured `vite.config.ts` with `vite-plugin-compression2` (`.gz` + `.br` output) and Vite 8 `manualChunks(id)` vendor chunk splitting (`vendor-react`, `vendor-query`, `vendor-radix`, `vendor-shared`).

- **UI State & Input Validation Standard (`AGENTS.md`, `CLAUDE.md`, `context/ai-workflow-rules.md`, `context/ui-context.md`)**: codified mandatory state enumeration prior to UI changes (visual shimmer skeletons replacing raw `"Loading..."` strings, empty, populated, valid/invalid, near-limit/exceeded, upload lifecycle, rate-limit, and normal vs. exaggerated state prominence hierarchy).
- **Structured Customer Reviews System (End-to-End)**:
  - Replaced image-screenshot-only `BUYER_HIGHLIGHT` review cards in `seed-data.ts`, `seed-storefront.ts`, and `PdpBuyersSection.tsx` with structured review records (`username`, `stars`, `message`, optional attached photo).
  - Shared Zod limits & contracts in `packages/shared/src/schemas/storefront.ts` (`STOREFRONT_REVIEW_LIMITS`: 2–40 char username, 1–5 star rating, 10–500 char message with 425-char warning threshold, 5 MB JPG/PNG/WEBP/AVIF image limit, max 80-char search query).
  - Public API endpoints in `apps/backend/src/modules/storefront/*`: `POST /api/storefront/reviews/media` (per-IP rate limit, size/MIME/extension validation, R2 `reviews/{id}/{filename}` storage) and `POST /api/storefront/reviews` (Zod validation, standalone Postgres review insert + product rating/count recomputation + cache invalidation).
  - Interactive `ReviewCard`, `ReviewPhotoDialog` lightbox, and `WriteReviewForm` (`apps/web/src/features/reviews/*`) wired across `PdpBuyersSection`, `BuyerReviewsSection`, and `SgcReviewsSection`, implementing live validation ticks, star picker hover/invalid cues, near-limit/over-limit counters, drag-and-drop optional photo upload with preview/replace/retry states, rate-limit warning, error recovery, and exaggerated celebratory confirmation cards.
- **Visual Skeletons & Full Page State Coverage (`apps/web/src/components/ui/StateFeedback/*`)**:
  - Added layout-matched CSS shimmer skeletons (`StoreHomeSkeleton`, `StoreCatalogSkeleton`, `StoreOfferSkeleton`, `StorePdpSkeleton`, `StoreSearchSkeleton`, `CollectionsGridSkeleton`, `SearchDialogRowsSkeleton`, `ReviewCardsSkeleton`), `StateBanner` (normal vs. exaggerated), `StoreErrorState` with retry triggers, and `StoreEmptyState` across `HomePage`, `ProductDetailPage`, `SgcCategoryPage`, `CollectionsGrid`, `IncenseCatalogView`, `PerfumeCatalogView`, `OffersView`, `SearchPage`, and `SearchDialog`.

- Shared Public Storefront Zod Contracts (`packages/shared/src/schemas/storefront.ts`): full typed schemas for `StorefrontShell`, `StorefrontSearch`, `StorefrontHome`, `StorefrontCollectionsDirectory`, `StorefrontCategoryCatalog`, `StorefrontOfferDetail`, and `StorefrontProductDetail`.
- Public Storefront API (`apps/backend/src/modules/storefront/*`):
  - Registered `/api/storefront/*` routes (`shell`, `search`, `home`, `collections`, `categories/:slug` with `Collection` slug fallback, `offers/:slug`, `products/:slug` resolving both product and variant slugs + `?variant=` selection).
  - Normalized legacy `sadhna.co` catalog URLs to internal SPA paths while keeping external policy/WhatsApp URLs intact, and extended Admin mutation cache invalidation across storefront namespaces.
- Complete Catalog & CMS Seed (`packages/db/prisma/seed-storefront.ts`, `seed-data.ts`, `seed.ts`): idempotently seeds all 29 collections, 6 categories, 52 products, variants, fragrance notes, craft/spec/usage rows, options/facets, offers, home sections, navigation menus, FAQs, and 471 buyer reviews via `PrismaNeonHttp`.
- Dynamic Storefront UI & Product Details (`apps/web`):
  - Dynamic `/products/:slug` PDP (`ProductDetailPage`, `ProductDetailView`, `PdpGallery`, `PdpBuyBox`, `PdpBuyersSection`, `PdpCraftDetails`, `PdpSeeWhyModal`) matching the reference layout across all product categories.
  - Added `/collections/:slug` (`DynamicCollectionPage` + `SgcCategoryPage`) and `/search` (`SearchPage` with `useStorefrontSearch`).
  - Migrated storefront shell (`AnnouncementBar`, `DesktopHeader`, `MobileHeader`, `MobileMenuDrawer`, `SearchDialog`, `CartDrawer`, footers), home landing sections (`features/landing`), collections directory (`features/collections`), SGC categories (`features/sgc-collection`), incense (`features/incense`), body perfume (`features/perfume`), and house box offers (`features/offers`) to TanStack Query hooks (`useStorefront*`) with `<StoreLink>` internal routing and `["storefront"]` cache invalidation from Admin mutations, removing obsolete static frontend `data/*.ts` catalog arrays and external `sadhna.co/products|collections|search` redirects while preserving Admin live previews.

- Shared Zod Admin Contracts (`packages/shared/src/schemas/admin/*`): full request/response validation schemas and shared UI tuple constants (`PRODUCT_STATUSES`, `OFFER_TYPES`, `PAGE_SECTION_TYPES`, `NAV_LOCATIONS`, `REVIEW_PLACEMENTS`, `FAQ_SCOPES`, etc.) across Catalog, Offers, Storefront CMS, Community, Stats, and R2 Media Upload.
- Backend Admin API (`apps/backend/src/modules/admin/*`):
  - Role-guarded `/api/admin/*` router (`requireRole("ADMIN")`), Neon HTTP-safe standalone mutations (no `$transaction()`, no `include:` on writes), edge/KV response cache invalidation on writes, and filename/SVG sanitization.
  - Endpoints for `/stats` (`overview`, `tab-counts`), `/media` (`POST /upload` to R2 `{entity}/{id}/{filename}`, `DELETE /:entity/:id/:filename`), `/products`, `/categories`, `/collections`, `/options`, `/offers`, `/pages`, `/sections`, `/carousel`, `/navigation`, `/settings`, `/announcements`, `/marquees`, `/trust-facts`, `/social-links`, `/reviews`, `/faqs`, `/users` (`PATCH /users/:id/role` with self-demotion & final-admin safeguards).
- Database Seed Optional Admin User (`packages/db/prisma/seed.ts`): optional `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_NAME` scrypt hash creation without hardcoding credentials in committed files.
- Web Auth & Responsive Admin Panel (`apps/web`):
  - Sign-in portal at `/login` (`LoginPage`), admin role gate (`RequireAuth` with `showForbiddenView`), and `FormData` support in `apiFetch` plus `resolveDisplayMediaUrl`.
  - Espresso Chrome + Warm Parchment Admin Shell (`AdminLayout`, `AdminSidebar` collapsible with `Ctrl+B`/`[`, `AdminTopNav` dual layout switcher persisted in `useAdminUiStore`, `AdminHeaderBar`, `AdminStatsBar`, `AdminPage` at `/admin`).
  - Shared overflow-free responsive primitives (`AdminFormCard`, `AdminImageUploader`, `AdminDialog`, sticky mobile table actions, chip input, pagination, skeletons) and all 14 management tabs: `Products`, `Categories`, `Collections`, `Options`, `Offers`, `Pages & Sections`, `Carousel`, `Navigation`, `Announcements & Marquees`, `Trust & Social`, `Reviews`, `FAQs`, `Site Settings`, and `Users`.

- Docker Postgres environment (`docker-compose.yml` running `postgres:17-alpine` on `:5432` and `local-neon-http-proxy` on `:4444`), local env config (`packages/db/.env.example`, `apps/backend/.dev.vars.example`), and automatic local HTTP proxy routing in `packages/db/src/client.ts`.
- Full dynamic storefront & catalog Prisma schema (`packages/db/prisma/schema.prisma`, initial migration `20261211083931_init_storefront_schema`) covering:
  - Global `SiteSettings`, `Announcement` carousel, `StoreTrustFact`, `SocialLink`, `MarqueeItem`
  - Dynamic `PageConfig`, `PageSection`, `CarouselSlide`, `ActionButton`, `SectionStat`, `SectionItem`
  - Desktop mega-menu, mobile drawer, and footers (`NavMenuGroup`, `NavLinkColumn`, `NavLinkItem`, `NavFeaturedProduct`)
  - Catalog hierarchy (`Collection` → `CollectionProduct` & `Category` → `Product` → `ProductVariant`, `ProductMedia`, `ProductNote`, `ProductSpec`, `ProductIngredient`, `ProductCraftNote`, `ProductUsageStep`, `SeeWhyConfig`, `SeeWhyCraftNote`, `ProductRelation`)
  - Product option & facet engine (`OptionGroup`, `OptionValue`, `ProductOption`, `CategoryOptionGroup`, `OfferOptionGroup` — supporting Morning/Evening, Purpose, Aroma, Filters, Perfume Scents & Personas)
  - Offers & box builder (`Offer`, `OfferProduct`, `OfferFreeGift`, `OfferValueRow`)
  - Customer `Review`s / UGC gallery (`ReviewPlacement`) and scoped `Faq`s (`FaqScope`)
- Idempotent seed script (`packages/db/prisma/seed.ts` with `prisma/wasm-preload.ts`) verified via `bun run db:seed` against Docker Postgres over `PrismaNeonHttp`.

- Turborepo + Bun 1.4.5 (pinned in `mise.toml`) monorepo: `apps/backend`, `apps/web`, `packages/{shared,db,typescript-config,eslint-config}`.
- Backend: Hono Worker with typed env validation, per-isolate service container, error envelope,
  CORS, secure headers, request id, auth guards, response cache middleware, two-tier cache,
  typed queue producer/consumer, cron registry, email provider (Resend + Mock), Sentry.
  Routes: `/api/health`, `/api/health/ready`, `/api/auth/*`, `/api/users/me`, `/api/media/:entity/:id/:filename`.
- DB: Prisma 7 + Neon HTTP adapter, concurrency limiter + safe retry extension, Better Auth models, seed stub.
- Web Landing & Storefront Routes (`apps/web`):
  - Self-hosted fonts (`Maharlika`, `SgcPrata`, `SgcLato`, `Mukta`, `SgcMuktaHi`, `Sahitya`, `Cormorant Garamond`, `Marcellus`) and local Sadhna storefront media under `public/assets/`.
  - Updated `tokens.css` and `context/ui-context.md` with the Sadhna Luxe palette, typography, and motion/performance rules.
  - Storefront shell (`AnnouncementBar`, responsive `DesktopHeader` with hover/focus mega-menu, sticky `MobileHeader`, lazy `MobileMenuDrawer`, `SearchDialog`, `CartDrawer`, and responsive `StorefrontFooter`) using `StoreLink` client-side navigation for all local routes.
  - Modular React landing page sections (`HeroSection`, `ScentRibbon`, `RitualCategoriesSection`, `HouseOfferSection`, `BestsellersSection`, `PlacesSection`, `HavanSection`, `PerfumeSection`, `CraftSection`, `VoicesSection`, `GiftingSection`) using CSS Modules with GPU-only transitions, `IntersectionObserver` marquee pause offscreen, and `content-visibility: auto`.
  - `/collections` route (`CollectionsPage`, `CollectionsGrid`, `CollectionCard`, `CollectionsPagination`, and `CollectionsFooter`).
  - `/collections/incense-sticks` route (`IncensePage` + modular `features/incense/`).
  - Shared `features/sgc-collection/` collection kit (`SgcHero`, `SgcFilterBar`, `SgcMarquee`, `SgcOfferBanner`, `SgcProductCard`, `SgcFinderSection`, `SgcGallerySection`, `SgcComparisonSection`, `SgcReviewsSection`, `SgcFaqSection`, `SgcStickyBar`, lazy `SgcSeeWhyModal`, `SgcCollectionView`) powering:
    - `/collections/organic-havan-cups` (`HavanPage`, `features/havan/`, `/assets/havan/*`)
    - `/collections/charcoal-free-dhoop-cones` (`DhoopPage`, `features/dhoop/`, `/assets/dhoop/*`)
    - `/collections/attar-spray` (`AttarPage`, `features/attar/`, `/assets/attar/*`)
    - `/collections/combos` (`CombosPage`, `features/combos/`, `/assets/combos/*`)
  - `/collections/body-perfume` route (`PerfumePage` + modular `features/perfume/`: `PerfumeHeroDiscovery`, `PerfumeGridSection`, `PerfumeEditorialSection`, `PerfumeOffersFaq`, `PerfumeCatalogView` with Filter/Sort sheets, Any-3 pick mode wired to cart trio discount, sticky bar via `IntersectionObserver`, and toast snackbar; `/assets/perfume/*`).
  - `/pages/999-combo-free-chandan-attar-spray` route (`OffersPage` + modular `features/offers/`: `OffersHero`, `OffersTray` sticky box builder with progress & free gifts, `OffersView` reusing shared incense grid/finder/gallery/reviews/FAQ & value breakdown card; `/assets/offers/*`). Fixed desktop/mobile layout around `ScentFinderSection` (`variant="contained"`) and moved below-fold editorial sections (`ReorderGallerySection`, value breakdown, `BuyerReviewsSection`, `IncenseFaqSection`) outside `.layout` to full storefront width, plus fixed desktop box card CTA contrast and hero/filter grid alignment.
  - `/products/guggal-havan-cup` route (`ProductDetailPage` + modular `features/product-detail/`: `PdpGallery`, `PdpBuyBox`, `PdpBuyersSection`, `PdpCraftDetails`, lazy `PdpSeeWhyModal`, `ProductDetailView` with `IntersectionObserver` sticky buy bar; `/assets/pdp/*`).
  - Updated navigation, mega-menu, search catalog, landing page, collections directory, and product cards so all implemented pages route locally with zero `sadhna.co` redirects.

- Admin Panel UX, Security, Performance & Shared Preview Upgrade (`apps/web`, `apps/backend`, `packages/db`, `packages/shared`):
  - **Shared Storefront Component Previews**: Parameterized real storefront components (`AnnouncementBar`, `HeroSection`, `SgcProductCard`, `CollectionCard`, `OffersTray`, `HouseOfferSection`, `CraftPillarCard`/`CraftSection`, `TestimonialQuoteCard`/`VoicesSection`, `SgcFaqSection`) with `previewMode` and optional props so `/admin` renders authentic storefront UI instead of recreated mockups (including `<SgcFilterBar>` & `<SgcFinderSection>` in `OptionsTab`).
  - **Sticky Admin Sidebar & CSS Layout Fix**: Fixed `position: sticky` on desktop `AdminSidebar` by replacing `overflow-x: hidden` with `overflow-x: clip` in `AdminLayout.module.css` & `AdminWorkspace.module.css` and adding `align-self: flex-start`.
  - **Unified Icon Registry & Visual Icon Picker (`AdminIconPicker`)**: Consolidated craft/spec/usage/trust SVGs into `<StoreIcon />` + `STORE_ICON_OPTIONS` (`apps/web/src/components/icons`) and replaced raw `iconKey` text inputs across `ProductsTab`, `PagesTab`, and `TrustSocialTab` with a searchable SVG icon dropdown.
  - **Human-Friendly Admin UX**: Created `labels.ts` human-readable dictionary for all enum identifiers (`OPTION_DISPLAY_KINDS`, `OPTION_GROUP_PLACEMENTS`, `OFFER_TYPES`, `PAGE_SECTION_TYPES`, `NAV_LOCATIONS`, `TRUST_FACT_PLACEMENTS`, `REVIEW_PLACEMENTS`, `FAQ_SCOPES`), added `<AdminSectionGuide>` 3-step banners + cross-tab quick navigation (`onNavigateTab`), native `<input type="color">` swatches + advanced slug collapse in `OptionsTab`, and sub-tabbed navigation across `OffersTab` and `SiteSettingsTab`.
  - **Hardened `/api/admin/*` Middlewares, DB Indexes & Query Optimization**: Added `adminSecurityHeaders`, `adminOriginGuard` (CSRF origin verification on mutations), `adminBodyLimit` (1 MB JSON / 18 MB upload), `adminRateLimit`, and structured `adminAuditLogger` (`apps/backend/src/middleware/admin.ts`); added `20261211100709_admin_query_indexes` Prisma migration (`@@index` & GIN indexes); consolidated `/stats/overview` via `groupBy`, pushed filter/search down to `listOptionGroups`, `listAnnouncements`, `listMarquees`, `listTrustFacts`, and `listOffers`, parallelized child sync writes via `Promise.all` + `createMany`, and added `keepPreviousData` + `useDebounce` across `apps/web/src/features/admin/api.ts` and tabs.

- **Product Details Page Sizing, Responsive Overflow & Image Proportions (`apps/web`, `apps/backend`, `packages/db`)**:
  - Bounded PDP review cards (`64×64` inline list thumbnails, `132px`/`120px` highlight photo cap, inline `Write a review` trigger in summary row, compact empty-reviews `StateBanner`, full-width `#reviews` span when no highlights exist).
  - Fixed horizontal page overflow on PDP & storefront routes by adding `minmax(0, 1fr)` track sizing to `.buyersGrid`, `.two`, `.sz`, `.ic4`, `.ins`, `.use`, `.blab`, `.chips`, adding `min-width: 0; max-width: 100%` on grid children/sections, and setting `overflow-x: clip` globally on `html, body` and page roots (`ProductDetailView`, `PerfumeCatalogView`, `CollectionsGrid`, `SearchPage`, `landingPrimitives`).
  - Fixed vertically stretched / zoomed `Goes well with` images by adding `height: auto;` in `base.css` (`img, video`) and `.xc img` (`aspect-ratio: 4 / 5; height: auto; flex: none;`), passing `rel.customImageUrl` / `rel.customHeading` from `storefront.service.ts`, and seeding the 9 `/assets/pdp/` 4:5 pack/bottle images on `guggal-havan-cup` `CROSS_SELL` relations.
- **Layout-Exact Responsive Shimmer Skeleton Overhaul (`dev` branch)**:
  - Replaced all generic placeholder blocks, raw loading text stubs (`"Loading global site configuration…"`, `"…"` stats, static `0` tab counts), and generic CSS spinners (`LoadingFallback`) with layout-accurate, breakpoint-matched, surface-matched shimmer skeletons across `StoreSkeletons.tsx`, `StoreSkeletons.module.css`, `RootLayout.tsx` (`RouteSkeletonFallback`, `CollectionsFooterSkeleton`), `RequireAuth.tsx`, header/announcement/footer shell loaders, `AdminStatsBar`, `SiteSettingsSkeleton`, and column-aware `AdminTableSkeleton` across all 13 tabular admin tabs.
  - Added per-section home band skeletons (`HomeSectionBandSkeleton` covering all 8 `HomeBandKey`s), paired `PdpBuyersSkeleton` & `PdpCraftDetailsSkeleton`, `CatalogSecondarySkeleton` (gallery strip + comparison table + reviews strip + sticky desktop FAQ), `StorePerfumeSecondarySkeleton`, `CollectionsGridSkeleton` (`12` 1:1 rounded-20 cards), and responsive mobile header/hero/ribbon/table fixes verified across `1440px`, `768px`, `375px`, and `320px` viewports with zero horizontal overflow or layout shifts.
- **Viewport + Buffer Lazy-Loading, Secondary Sentinels & Per-Section Cache Fix (`dev` branch)**:
  - Expanded lookahead buffer in `ViewportLazy` (`1800px 0px` default), `HomePage` (`2200px 0px`), `PerfumeCatalogView` (`1600px 0px`), `CollectionsGrid` (`1200px 0px`), and secondary sentinels on `SgcCategoryPage`, `IncenseCatalogView`, and `ProductDetailPage` (`1800px 0px`, plus `#reviews` hash awareness) so below-the-fold sections finish preloading ahead of slow scroll instead of triggering just before entering the viewport.
  - Fixed reversed secondary loading guards (`isSecondaryLoading` previously evaluated `nearSecondary && isSecondaryPending`, mounting empty sections first and swapping into skeletons mid-scroll) across `ProductDetailPage`, `SgcCategoryPage`, and `IncenseCatalogView`; added parallel `React.lazy` chunk preloading (`HomePage`, `secondaryChunks.ts` across catalog views, and `ProductDetailView`) and removed leftover `"Loading more collections…"` button text in `CollectionsGrid`.
  - Updated `apps/backend/src/modules/storefront/storefront.routes.ts` and `storefront.service.ts` to cache `/api/storefront/home/sections` individually per section key (`home-section:{key}` in namespace `"pages"` with deterministic merge/dedupe) instead of combinatorial `?keys=...` URL strings, parallelized `getStorefrontShell` waves, skipped unused `slides` joins on non-hero `/home/sections` queries, and verified zero visible slow-scroll skeletons across desktop (`1440×900`) and mobile (`375×812`).

## Next

- [ ] Fill in `context/project-overview.md` (product definition) once domain scope is finalized.
- [x] Expand `packages/db/prisma/seed.ts` to cover the full dataset of all remaining scents, dhoop cones, attar sprays, combos, and buyer reviews (`seed-storefront.ts`).
- [x] Add public storefront read APIs (`apps/backend`) and TanStack Query hooks (`apps/web`) to replace remaining public storefront static data imports with live DB queries managed in `/admin`.
- [ ] Create Cloudflare resources: R2 buckets `stc-media-dev`/`stc-media`, queues `stc-tasks-dev`/`stc-tasks`.
- [ ] Dynamic customer cart/order checkout integration.
- [x] Expand remaining individual `/products/:slug` PDPs dynamically when catalog API routes are connected.

## Open questions

- Product scope and domain entities for STC.
- Production domain (replace `example.com` in `apps/backend/wrangler.jsonc`).
- Google OAuth needed at launch?
