import { Hono } from "hono";
import { z } from "zod";
import { NotFoundError } from "../../errors/app-error.ts";
import { validate } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";

const SEGMENT = /^[a-z0-9][a-z0-9-]*$/;
const FILENAME = /^[\w][\w.-]*\.[a-z0-9]+$/i;

const paramsSchema = z.object({
  entity: z.string().regex(SEGMENT),
  id: z.string().regex(/^[\w-]+$/),
  filename: z.string().regex(FILENAME),
});

/**
 * GET /api/media/:entity/:id/:filename
 * Strict 1:1 lookup of R2 key `{entity}/{id}/{filename}`. Missing → 404. No
 * fallbacks, no guessing. Responses are stored in the Workers edge cache.
 */
export const mediaRoutes = new Hono<AppEnv>().get(
  "/:entity/:id/:filename",
  validate("param", paramsSchema),
  async (c) => {
    const edgeCache = caches.default;
    const cached = await edgeCache.match(c.req.raw);
    if (cached) return cached;

    const { entity, id, filename } = c.req.valid("param");
    const object = await c.var.services.media.get(`${entity}/${id}/${filename}`);
    if (!object) throw new NotFoundError("Media not found");

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("Cache-Control", "public, max-age=31536000, immutable");

    const response = new Response(object.body, { headers });
    c.executionCtx.waitUntil(edgeCache.put(c.req.raw, response.clone()));
    return response;
  },
);
