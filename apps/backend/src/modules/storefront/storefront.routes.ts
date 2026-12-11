import {
  createStorefrontReviewSchema,
  STOREFRONT_REVIEW_LIMITS,
  type StorefrontHomeSectionsResponse,
  type StorefrontReviewUploadResult,
} from "@repo/shared";
import { Hono } from "hono";
import { BadRequestError } from "../../errors/app-error.ts";
import { CACHE_NAMESPACES } from "../../lib/cache-namespaces.ts";
import { ok, validate } from "../../lib/http.ts";
import { getClientIp } from "../../lib/rate-limit.ts";
import { prepareValidatedMediaUpload } from "../../lib/upload.ts";
import { cacheResponse, isCacheBypassRequest } from "../../middleware/cache.ts";
import type { AppEnv } from "../../types.ts";
import * as storefrontService from "./storefront.service.ts";

const HOME_SECTIONS_TTL_SECONDS = 300;
const homeSectionCacheKey = (key: string) => `home-section:${key}`;

function dedupeById<T extends { id: string }>(items: readonly T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

function splitHomeSectionFragment(
  data: StorefrontHomeSectionsResponse,
  key: string,
): StorefrontHomeSectionsResponse {
  return {
    sections: data.sections.filter((s) => s.sectionKey === key),
    marqueeItems: key === "scent_ribbon" ? data.marqueeItems : [],
    trustFacts: key === "craft" ? data.trustFacts : [],
    reviews: key === "voices" ? data.reviews : [],
    bestsellers: key === "bestsellers" ? data.bestsellers : [],
    categories: key === "ritual_categories" ? data.categories : [],
  };
}

function mergeHomeSectionFragments(
  fragments: readonly StorefrontHomeSectionsResponse[],
): StorefrontHomeSectionsResponse {
  return {
    sections: dedupeById(fragments.flatMap((f) => f.sections)).sort(
      (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
    ),
    marqueeItems: dedupeById(fragments.flatMap((f) => f.marqueeItems)).sort(
      (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
    ),
    trustFacts: dedupeById(fragments.flatMap((f) => f.trustFacts)).sort(
      (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id),
    ),
    reviews: dedupeById(fragments.flatMap((f) => f.reviews)),
    bestsellers: dedupeById(fragments.flatMap((f) => f.bestsellers)),
    categories: dedupeById(fragments.flatMap((f) => f.categories)),
  };
}

export const storefrontRoutes = new Hono<AppEnv>()
  .get(
    "/shell",
    cacheResponse({ namespace: "navigation", ttlSeconds: 300 }),
    async (c) => {
      const data = await storefrontService.getStorefrontShell(c.var.services.db);
      return ok(c, data);
    },
  )
  .get(
    "/search",
    cacheResponse({ namespace: "catalog", ttlSeconds: 300 }),
    async (c) => {
      const q = (c.req.query("q") ?? "").slice(
        0,
        STOREFRONT_REVIEW_LIMITS.MAX_SEARCH_QUERY_LENGTH,
      );
      const data = await storefrontService.getStorefrontSearch(
        c.var.services.db,
        q,
      );
      return ok(c, data);
    },
  )
  .get(
    "/home",
    cacheResponse({ namespace: "pages", ttlSeconds: 300 }),
    async (c) => {
      const band = c.req.query("band") === "above" ? "above" : "all";
      const data = await storefrontService.getStorefrontHome(c.var.services.db, {
        band,
      });
      return ok(c, data);
    },
  )
  .get(
    "/home/sections",
    async (c) => {
      const keysParam = c.req.query("keys") ?? "";
      const keys = Array.from(
        new Set(
          keysParam
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean),
        ),
      ).sort();
      if (keys.length === 0) {
        throw new BadRequestError("Query parameter 'keys' must include at least one section key.");
      }

      if (isCacheBypassRequest(c.req.raw.headers)) {
        const data = await storefrontService.getStorefrontHomeSections(
          c.var.services.db,
          keys,
        );
        c.header("Cache-Control", "no-store");
        c.header("X-Cache", "BYPASS");
        return ok(c, data);
      }

      const { cache, db } = c.var.services;
      // Cache each home section individually under the "pages" namespace so any
      // batch permutation (slow scroll vs fast scroll vs viewport size) hits Redis/L1.
      const cachedPerKey = await Promise.all(
        keys.map(async (k) => ({
          key: k,
          value: await cache.get<StorefrontHomeSectionsResponse>(
            "pages",
            homeSectionCacheKey(k),
          ),
        })),
      );

      const hits: StorefrontHomeSectionsResponse[] = [];
      const missingKeys: string[] = [];
      for (const entry of cachedPerKey) {
        if (entry.value) hits.push(entry.value);
        else missingKeys.push(entry.key);
      }

      if (missingKeys.length === 0) {
        c.header("X-Cache", "HIT");
        c.header("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
        return ok(c, mergeHomeSectionFragments(hits));
      }

      const { value: loaded, status } =
        await cache.getOrLoad<StorefrontHomeSectionsResponse>(
          "pages",
          `/storefront/home/sections?keys=${missingKeys.join(",")}`,
          HOME_SECTIONS_TTL_SECONDS,
          async () => ({
            cacheable: true,
            value: await storefrontService.getStorefrontHomeSections(db, missingKeys),
          }),
        );

      await Promise.all(
        missingKeys.map((k) =>
          cache.set(
            "pages",
            homeSectionCacheKey(k),
            splitHomeSectionFragment(loaded, k),
            HOME_SECTIONS_TTL_SECONDS,
          ),
        ),
      );

      c.header("X-Cache", status);
      c.header("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
      return ok(c, mergeHomeSectionFragments([...hits, loaded]));
    },
  )
  .get(
    "/collections",
    cacheResponse({ namespace: "collections", ttlSeconds: 300 }),
    async (c) => {
      const rawPage = Number(c.req.query("page") ?? "1");
      const rawLimit = Number(c.req.query("limit") ?? "0");
      const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
      const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.floor(rawLimit) : 0;
      const data = await storefrontService.getStorefrontCollections(
        c.var.services.db,
        page,
        limit,
      );
      return ok(c, data);
    },
  )
  .get(
    "/categories/:slug/secondary",
    cacheResponse({ namespace: "categories", ttlSeconds: 300 }),
    async (c) => {
      const slug = c.req.param("slug");
      const data = await storefrontService.getStorefrontCategorySecondary(
        c.var.services.db,
        slug,
      );
      return ok(c, data);
    },
  )
  .get(
    "/categories/:slug",
    cacheResponse({ namespace: "categories", ttlSeconds: 300 }),
    async (c) => {
      const slug = c.req.param("slug");
      const part = c.req.query("part") === "core" ? "core" : "all";
      const data = await storefrontService.getStorefrontCategoryCatalog(
        c.var.services.db,
        slug,
        { part },
      );
      return ok(c, data);
    },
  )
  .get(
    "/offers/:slug",
    cacheResponse({ namespace: "offers", ttlSeconds: 300 }),
    async (c) => {
      const slug = c.req.param("slug");
      const data = await storefrontService.getStorefrontOfferDetail(
        c.var.services.db,
        slug,
      );
      return ok(c, data);
    },
  )
  .get(
    "/products/:slug/secondary",
    cacheResponse({ namespace: "products", ttlSeconds: 300 }),
    async (c) => {
      const slug = c.req.param("slug");
      const data = await storefrontService.getStorefrontProductSecondary(
        c.var.services.db,
        slug,
      );
      return ok(c, data);
    },
  )
  .get(
    "/products/:slug",
    cacheResponse({ namespace: "products", ttlSeconds: 300 }),
    async (c) => {
      const slug = c.req.param("slug");
      const variant = c.req.query("variant") ?? undefined;
      const part = c.req.query("part") === "core" ? "core" : "all";
      const data = await storefrontService.getStorefrontProductDetail(
        c.var.services.db,
        slug,
        variant,
        { part },
      );
      return ok(c, data);
    },
  )
  .post("/reviews/media", async (c) => {
    await c.var.services.rateLimiter.enforce(c, "publicUpload", getClientIp(c));

    const declaredLength = Number(c.req.header("Content-Length") ?? "0");
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > STOREFRONT_REVIEW_LIMITS.MAX_IMAGE_BYTES + 262_144
    ) {
      throw new BadRequestError("Attached image exceeds the 5 MB limit.");
    }

    const body = await c.req.parseBody();
    const rawFile = body["file"];
    if (!(rawFile instanceof File)) {
      throw new BadRequestError("Please select an image file to upload.");
    }

    const { filename, contentType, payload } = await prepareValidatedMediaUpload({
      file: rawFile,
      allowedExtensions: STOREFRONT_REVIEW_LIMITS.ALLOWED_IMAGE_EXTENSIONS,
      allowedMimeTypes: STOREFRONT_REVIEW_LIMITS.ALLOWED_IMAGE_MIME_TYPES,
      maxBytesForExt: () => STOREFRONT_REVIEW_LIMITS.MAX_IMAGE_BYTES,
      defaultFilename: "photo.jpg",
      fallbackBase: "review",
      unsupportedMessage:
        "Unsupported image format. Please attach a JPG, PNG, WEBP, or AVIF image.",
    });

    const folderId =
      filename.replace(/\.[^/.]+$/, "").slice(-12).replace(/[^a-z0-9]/gi, "") ||
      "uploads";
    const key = `reviews/${folderId}/${filename}`;

    await c.var.services.media.put(key, payload, {
      httpMetadata: { contentType },
    });

    const result: StorefrontReviewUploadResult = {
      key,
      filename,
      url: `/api/media/${key}`,
    };

    return ok(c, result, 201);
  })
  .post(
    "/reviews",
    validate("json", createStorefrontReviewSchema),
    async (c) => {
      await c.var.services.rateLimiter.enforce(c, "publicReview", getClientIp(c));
      const input = c.req.valid("json");
      const result = await storefrontService.createStorefrontReview(
        c.var.services.db,
        input,
      );
      await c.var.services.cache.invalidate(...CACHE_NAMESPACES.REVIEW);
      return ok(c, result, 201);
    },
  );
