import {
  createStorefrontReviewSchema,
  type MediaUploadResult,
  slugStringSchema,
} from "@repo/shared";
import { Hono } from "hono";
import { z } from "zod";
import { BadRequestError } from "../../errors/app-error.ts";
import { CACHE_NAMESPACES } from "../../lib/cache-namespaces.ts";
import { ok, validate } from "../../lib/http.ts";
import { getClientIp } from "../../lib/rate-limit.ts";
import { MEDIA_ENTITY_ID_RE, prepareValidatedMediaUpload } from "../../lib/upload.ts";
import { cacheResponse } from "../../middleware/cache.ts";
import type { AppEnv } from "../../types.ts";
import {
  createStorefrontReview,
  getStorefrontHomeAbove,
  getStorefrontHomeSections,
  getStorefrontProductDetail,
  getStorefrontProductDetailSecondary,
  getStorefrontProductsCatalog,
  getStorefrontProductsSecondary,
  getStorefrontShell,
  searchStorefront,
} from "./storefront.service.ts";

const ALLOWED_REVIEW_IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".avif"] as const;
const MAX_REVIEW_IMAGE_BYTES = 5 * 1024 * 1024;

const homeSectionsQuerySchema = z.object({
  keys: z.string().trim().min(1),
});

const productSlugParamSchema = z.object({
  slug: slugStringSchema,
});

const searchQuerySchema = z.object({
  q: z.string().trim().max(120).default(""),
});

export const storefrontRoutes = new Hono<AppEnv>()
  .get("/shell", cacheResponse({ namespace: "shell", ttlSeconds: 300 }), async (c) => {
    const data = await getStorefrontShell(c.var.services.db);
    return ok(c, data);
  })
  .get("/home", cacheResponse({ namespace: "home", ttlSeconds: 300 }), async (c) => {
    const data = await getStorefrontHomeAbove(c.var.services.db);
    return ok(c, data);
  })
  .get(
    "/home/sections",
    cacheResponse({ namespace: "home", ttlSeconds: 300 }),
    validate("query", homeSectionsQuerySchema),
    async (c) => {
      const { keys } = c.req.valid("query");
      const parsedKeys = keys
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      const data = await getStorefrontHomeSections(c.var.services.db, parsedKeys);
      return ok(c, data);
    },
  )
  .get("/products", cacheResponse({ namespace: "products", ttlSeconds: 300 }), async (c) => {
    const data = await getStorefrontProductsCatalog(c.var.services.db);
    return ok(c, data);
  })
  .get(
    "/products/secondary",
    cacheResponse({ namespace: "products", ttlSeconds: 300 }),
    async (c) => {
      const data = await getStorefrontProductsSecondary(c.var.services.db);
      return ok(c, data);
    },
  )
  .get(
    "/products/:slug",
    cacheResponse({ namespace: "product-detail", ttlSeconds: 300 }),
    validate("param", productSlugParamSchema),
    async (c) => {
      const { slug } = c.req.valid("param");
      const data = await getStorefrontProductDetail(c.var.services.db, slug);
      return ok(c, data);
    },
  )
  .get(
    "/products/:slug/secondary",
    cacheResponse({ namespace: "product-detail", ttlSeconds: 300 }),
    validate("param", productSlugParamSchema),
    async (c) => {
      const { slug } = c.req.valid("param");
      const data = await getStorefrontProductDetailSecondary(c.var.services.db, slug);
      return ok(c, data);
    },
  )
  .get(
    "/search",
    cacheResponse({ namespace: "search", ttlSeconds: 180 }),
    validate("query", searchQuerySchema),
    async (c) => {
      const { q } = c.req.valid("query");
      const data = await searchStorefront(c.var.services.db, q);
      return ok(c, data);
    },
  )
  .post("/reviews/media", async (c) => {
    await c.var.services.rateLimiter.enforce(c, "publicUpload", getClientIp(c));
    const body = await c.req.parseBody();
    const rawFile = body["file"];
    const rawProductId = body["productId"];

    if (!(rawFile instanceof File)) {
      throw new BadRequestError("Please select an image file to upload.");
    }

    const folderId =
      typeof rawProductId === "string" && MEDIA_ENTITY_ID_RE.test(rawProductId.trim())
        ? rawProductId.trim()
        : "uploads";

    const { filename, contentType, payload } = await prepareValidatedMediaUpload({
      file: rawFile,
      allowedExtensions: ALLOWED_REVIEW_IMAGE_EXTENSIONS,
      maxBytesForExt: () => MAX_REVIEW_IMAGE_BYTES,
      defaultFilename: "review-photo.webp",
      fallbackBase: "review-photo",
      unsupportedMessage: "Only JPG, PNG, WEBP, or AVIF images up to 5 MB are allowed.",
    });

    const key = `review/${folderId}/${filename}`;
    await c.var.services.media.put(key, payload, { httpMetadata: { contentType } });

    const result: MediaUploadResult = {
      key,
      filename,
      url: `/api/media/${key}`,
    };
    return ok(c, result, 201);
  })
  .post("/reviews", validate("json", createStorefrontReviewSchema), async (c) => {
    await c.var.services.rateLimiter.enforce(c, "publicReview", getClientIp(c));
    const input = c.req.valid("json");
    const created = await createStorefrontReview(c.var.services.db, input);
    await c.var.services.cache.invalidate(...CACHE_NAMESPACES.REVIEW);
    return ok(c, created, 201);
  });
