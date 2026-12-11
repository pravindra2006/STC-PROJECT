import {
  createStorefrontReviewSchema,
  STOREFRONT_REVIEW_LIMITS,
  type StorefrontReviewUploadResult,
} from "@repo/shared";
import { Hono, type Context } from "hono";
import {
  BadRequestError,
  PayloadTooLargeError,
  TooManyRequestsError,
} from "../../errors/app-error.ts";
import { ok, validate } from "../../lib/http.ts";
import { cacheResponse } from "../../middleware/cache.ts";
import type { AppEnv } from "../../types.ts";
import * as storefrontService from "./storefront.service.ts";

const RATE_WINDOW_MS = 5 * 60_000;
const REVIEW_SUBMIT_LIMIT = 8;
const REVIEW_UPLOAD_LIMIT = 12;
const publicRateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkPublicRateLimit(c: Context<AppEnv>, action: "review" | "upload") {
  const now = Date.now();
  if (publicRateBuckets.size > 300) {
    for (const [k, b] of publicRateBuckets) {
      if (b.resetAt <= now) publicRateBuckets.delete(k);
    }
  }
  const ip =
    c.req.header("cf-connecting-ip") ??
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local";
  const key = `${action}:${ip}`;
  const limit = action === "upload" ? REVIEW_UPLOAD_LIMIT : REVIEW_SUBMIT_LIMIT;
  const bucket = publicRateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    publicRateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return;
  }
  if (bucket.count >= limit) {
    const retrySec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    c.header("Retry-After", String(retrySec));
    throw new TooManyRequestsError(
      `Too many ${action === "upload" ? "image uploads" : "review submissions"}. Please try again in a moment.`,
    );
  }
  bucket.count += 1;
}

function buildReviewUploadFilename(originalName: string): {
  filename: string;
  contentType: string;
} {
  const lower = originalName.trim().toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  const ext = dotIdx >= 0 ? lower.slice(dotIdx) : "";
  const allowed: readonly string[] = STOREFRONT_REVIEW_LIMITS.ALLOWED_IMAGE_EXTENSIONS;
  if (!allowed.includes(ext)) {
    throw new BadRequestError(
      "Unsupported file format. Please attach a JPG, PNG, WEBP, or AVIF image.",
    );
  }

  const baseRaw = (dotIdx >= 0 ? originalName.slice(0, dotIdx) : originalName)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const safeBase = baseRaw && /^[a-z0-9]/.test(baseRaw) ? baseRaw : "review";
  const filename = `${safeBase}-${crypto.randomUUID().slice(0, 8)}${ext}`;

  const contentType =
    ext === ".png"
      ? "image/png"
      : ext === ".webp"
        ? "image/webp"
        : ext === ".avif"
          ? "image/avif"
          : "image/jpeg";

  return { filename, contentType };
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
      const data = await storefrontService.getStorefrontHome(c.var.services.db);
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
    "/categories/:slug",
    cacheResponse({ namespace: "categories", ttlSeconds: 300 }),
    async (c) => {
      const slug = c.req.param("slug");
      const data = await storefrontService.getStorefrontCategoryCatalog(
        c.var.services.db,
        slug,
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
    "/products/:slug",
    cacheResponse({ namespace: "products", ttlSeconds: 300 }),
    async (c) => {
      const slug = c.req.param("slug");
      const variant = c.req.query("variant") ?? undefined;
      const data = await storefrontService.getStorefrontProductDetail(
        c.var.services.db,
        slug,
        variant,
      );
      return ok(c, data);
    },
  )
  .post("/reviews/media", async (c) => {
    checkPublicRateLimit(c, "upload");

    const declaredLength = Number(c.req.header("Content-Length") ?? "0");
    if (
      Number.isFinite(declaredLength) &&
      declaredLength > STOREFRONT_REVIEW_LIMITS.MAX_IMAGE_BYTES + 262_144
    ) {
      throw new PayloadTooLargeError("Attached image exceeds the 5 MB limit.");
    }

    const body = await c.req.parseBody();
    const rawFile = body["file"];
    if (!(rawFile instanceof File)) {
      throw new BadRequestError("Please select an image file to upload.");
    }
    if (rawFile.size <= 0) {
      throw new BadRequestError("Attached image file is empty.");
    }
    if (rawFile.size > STOREFRONT_REVIEW_LIMITS.MAX_IMAGE_BYTES) {
      throw new PayloadTooLargeError("Attached image exceeds the 5 MB size limit.");
    }

    const allowedMimes: readonly string[] = STOREFRONT_REVIEW_LIMITS.ALLOWED_IMAGE_MIME_TYPES;
    if (rawFile.type && !allowedMimes.includes(rawFile.type.toLowerCase())) {
      throw new BadRequestError(
        "Unsupported image MIME type. Please upload JPG, PNG, WEBP, or AVIF.",
      );
    }

    const { filename, contentType } = buildReviewUploadFilename(rawFile.name || "photo.jpg");
    const folderId = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    const key = `reviews/${folderId}/${filename}`;
    const buffer = await rawFile.arrayBuffer();

    await c.var.services.media.put(key, buffer, {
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
      checkPublicRateLimit(c, "review");
      const input = c.req.valid("json");
      const result = await storefrontService.createStorefrontReview(
        c.var.services.db,
        input,
      );
      await c.var.services.cache.invalidate(
        "reviews",
        "products",
        "categories",
        "pages",
        "catalog",
        "offers",
      );
      return ok(c, result, 201);
    },
  );
