# Progress Tracker

## Current phase

**Phase 6 — Structured Reviews System, Visual Shimmer Skeletons & Full UI State Validation (`dev` branch)** ✅ (2026-12-11)

## Done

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
