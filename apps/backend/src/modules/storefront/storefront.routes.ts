import {
  createStorefrontReviewSchema,
  STOREFRONT_REVIEW_LIMITS,
  type StorefrontReviewUploadResult,
} from "@repo/shared";
import { Hono } from "hono";
import { BadRequestError } from "../../errors/app-error.ts";
import { CACHE_NAMESPACES } from "../../lib/cache-namespaces.ts";
import { ok, validate } from "../../lib/http.ts";
import { getClientIp } from "../../lib/rate-limit.ts";
import { prepareValidatedMediaUpload } from "../../lib/upload.ts";
import { cacheResponse } from "../../middleware/cache.ts";
import type { AppEnv } from "../../types.ts";
import * as storefrontService from "./storefront.service.ts";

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
    cacheResponse({ namespace: "pages", ttlSeconds: 300 }),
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
      const data = await storefrontService.getStorefrontHomeSections(
        c.var.services.db,
        keys,
      );
      return ok(c, data);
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
