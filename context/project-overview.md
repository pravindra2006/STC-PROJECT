# Project Overview — STC

## Overview

STC is an artisan **Incense Sticks** e-commerce storefront and simplified operations portal. The catalog focuses strictly on hand-rolled Incense Sticks (single-scent packs and pure incense multi-packs). Customers browse scents from the editorial homepage or filter the unified `/products` catalog by dynamic admin-managed categories, inspect full scent/burn details on `/products/:slug`, and unlock automatic threshold offers directly inside the Cart Drawer.

## Goals

1. **Focused Incense Catalog:** Showcase STC Incense Sticks clearly with pack-size switching, fragrance note previews, craft transparency, and verified customer reviews.
2. **Unified Filtering Without Route Bloat:** All custom Categories act as filter chips (`?category=<slug>`) on `/products` and quick-filter entry points from the Header (`Products`) and Homepage, rather than separate category or collection landing pages.
3. **Cart-Only Threshold Offers:** Automatic promotional discounts triggered strictly in the Cart Drawer based on either minimum **Product Count** or minimum **Cart Total**, supporting `% off` or `₹ flat off`, displaying the best qualified offer and smart upsell suggestions for unmet tiers.
4. **Approachable Admin Console:** A simple 6-tab `/admin` workspace designed for quick daily management without technical CMS complexity, starting with a unified **Categories & Products** view (create/manage categories on top, create/edit products below with a category dropdown).

## Users & roles

- `USER` — Storefront shopper (browse `/`, `/products`, `/products/:slug`, `/search`, manage cart, submit product reviews).
- `ADMIN` — Store operator managing Products, Categories, Cart Offers, Homepage & Banners, Reviews & FAQs, Site Settings, and Users via `/admin`.

## Core user flows

1. **Browse & Filter:** Visit `/` or click `Products` in header -> land on `/products` -> filter dynamically by custom Categories -> flip scent notes, switch pack size, or add straight to Cart.
2. **Product Detail:** Open `/products/:slug` -> inspect pack sizes, fragrance notes, craft/ingredients, buyer reviews & ratings, and FAQs.
3. **Cart Offers:** Open Cart Drawer -> auto-apply the single highest-value matching rule -> view progress bars / quick-add suggestions for higher offer tiers.
4. **Admin Management:** Sign in -> `/admin` -> manage the 6 focused tabs (`Categories & Products` where categories sit above products and products link via a primary category dropdown + optional extra filter tags, `Cart Offers`, `Homepage & Banners`, `Reviews & FAQs`, `Store Settings`, `Team & Customers`).

## Scope

### In scope

- Edge API on Cloudflare Workers (Hono), SPA on Vite + React 19 + React Router 7.
- Neon Postgres via Prisma 7, Better Auth, R2 media, Upstash/Docker Redis cache, Queues, Cron.
- Unified `/products` catalog with `?category=<slug>` filtering, `/products/:slug`, `/search`, `/login`, `/admin`.
- Automatic Cart Drawer offer calculation & suggestions (`PRODUCT_COUNT` and `CART_TOTAL` conditions; `PERCENTAGE` and `FIXED_AMOUNT` discounts).

### Out of scope

- Non-incense product lines (Havan Cups, Dhoop Cones, Attar Sprays, Body Perfumes, mixed Pooja combo boxes).
- Dedicated `/collections`, `/collections/:slug`, `/categories/:slug`, or `/offers` pages.
- Interactive Build-a-Box configurator, attribute/option matrix builders, and arbitrary multi-page layout builders in Admin.
