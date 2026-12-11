import type { MediaUploadResult } from "@repo/shared";
import { Hono } from "hono";
import { z } from "zod";
import { BadRequestError } from "../../errors/app-error.ts";
import { ok, validate } from "../../lib/http.ts";
import {
  MEDIA_ENTITY_ID_RE,
  MEDIA_FILENAME_RE,
  MEDIA_SEGMENT_RE,
  prepareValidatedMediaUpload,
} from "../../lib/upload.ts";
import type { AppEnv } from "../../types.ts";

const ALLOWED_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".svg",
] as const;

const MAX_SVG_BYTES = 2 * 1024 * 1024;
const MAX_RASTER_BYTES = 15 * 1024 * 1024;

const deleteParamsSchema = z.object({
  entity: z.string().regex(MEDIA_SEGMENT_RE),
  id: z.string().regex(MEDIA_ENTITY_ID_RE),
  filename: z.string().regex(MEDIA_FILENAME_RE),
});

export const adminMediaRoutes = new Hono<AppEnv>()
  .post("/upload", async (c) => {
    const body = await c.req.parseBody();
    const rawFile = body["file"];
    const rawEntity = body["entity"];
    const rawEntityId = body["entityId"];

    if (!(rawFile instanceof File)) {
      throw new BadRequestError("A valid image file field 'file' is required.");
    }

    const entity =
      typeof rawEntity === "string" ? rawEntity.trim().toLowerCase() : "general";
    const entityId = typeof rawEntityId === "string" ? rawEntityId.trim() : "shared";

    if (!MEDIA_SEGMENT_RE.test(entity)) {
      throw new BadRequestError("Invalid entity folder name.");
    }
    if (!MEDIA_ENTITY_ID_RE.test(entityId)) {
      throw new BadRequestError("Invalid entityId format.");
    }

    const { filename, contentType, payload } = await prepareValidatedMediaUpload({
      file: rawFile,
      allowedExtensions: ALLOWED_EXTENSIONS,
      maxBytesForExt: (ext) => (ext === ".svg" ? MAX_SVG_BYTES : MAX_RASTER_BYTES),
      defaultFilename: "upload.webp",
      fallbackBase: "media",
      unsupportedMessage:
        "Unsupported file type. Allowed formats: JPG, JPEG, PNG, WEBP, GIF, AVIF, SVG.",
    });

    const key = `${entity}/${entityId}/${filename}`;
    await c.var.services.media.put(key, payload, {
      httpMetadata: { contentType },
    });

    const result: MediaUploadResult = {
      key,
      filename,
      url: `/api/media/${key}`,
    };

    return ok(c, result, 201);
  })
  .delete("/:entity/:id/:filename", validate("param", deleteParamsSchema), async (c) => {
    const { entity, id, filename } = c.req.valid("param");
    const key = `${entity}/${id}/${filename}`;
    await c.var.services.media.delete(key);
    const mediaPath = `/api/media/${key}`;
    const origin = new URL(c.req.url).origin;
    const frontendOrigin = c.var.services.config.FRONTEND_URL;
    const edgeCache = caches.default;
    await edgeCache.delete(new Request(`${origin}${mediaPath}`)).catch(() => {});
    if (frontendOrigin && frontendOrigin !== origin) {
      await edgeCache
        .delete(new Request(`${frontendOrigin}${mediaPath}`))
        .catch(() => {});
    }
    return ok(c, { deleted: true, id: key });
  });
