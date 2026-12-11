# Progress Tracker

## Current phase

**Phase 4 — Sadhna Admin Panel, Admin CRUD APIs, R2 Media Upload & `/login` Portal** ✅ (2026-12-11, `dev` branch)

## Done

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

## Next

- [ ] Fill in `context/project-overview.md` (product definition) once domain scope is finalized.
- [ ] Expand `packages/db/prisma/seed.ts` to cover the full dataset of all remaining scents, dhoop cones, attar sprays, combos, and buyer reviews if desired for dev/prod seeding.
- [ ] Add public storefront read APIs (`apps/backend`) and TanStack Query hooks (`apps/web`) to replace remaining public storefront static data imports with live DB queries managed in `/admin`.
- [ ] Create Cloudflare resources: R2 buckets `stc-media-dev`/`stc-media`, queues `stc-tasks-dev`/`stc-tasks`.
- [ ] Dynamic customer cart/order checkout integration.
- [ ] Expand remaining individual `/products/:slug` PDPs dynamically when catalog API routes are connected.

## Open questions

- Product scope and domain entities for STC.
- Production domain (replace `example.com` in `apps/backend/wrangler.jsonc`).
- Google OAuth needed at launch?
