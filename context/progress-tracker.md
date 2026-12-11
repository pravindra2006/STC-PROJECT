# Progress Tracker

## Current phase

**Phase 2 — Reference Collection, Offer & Product Pages** ✅ (2026-12-10, `dev` branch)

## Done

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

## Next

- [ ] Fill in `context/project-overview.md` (product definition) once domain scope is finalized.
- [ ] Create Neon project; fill `packages/db/.env` + `apps/backend/.dev.vars`; run first migration (`bun run db:migrate --name init`).
- [ ] Create Cloudflare resources: R2 buckets `stc-media-dev`/`stc-media`, queues `stc-tasks-dev`/`stc-tasks`.
- [ ] Auth UI & dynamic catalog/cart backend integration.
- [ ] Expand remaining individual `/products/:slug` PDPs dynamically if needed when catalog backend is connected.

## Open questions

- Product scope and domain entities for STC.
- Production domain (replace `example.com` in `apps/backend/wrangler.jsonc`).
- Google OAuth needed at launch?
