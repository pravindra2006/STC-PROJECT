import type { MediaUploadResult } from "@repo/shared";
import { Hono } from "hono";
import { z } from "zod";
import { BadRequestError } from "../../errors/app-error.ts";
import { ok, validate } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";

const SEGMENT = /^[a-z0-9][a-z0-9-]*$/;
const ENTITY_ID = /^[\w-]+$/;
const FILENAME = /^[\w][\w.-]*\.[a-z0-9]+$/i;

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".svg",
]);

const MAX_SVG_BYTES = 2 * 1024 * 1024;
const MAX_RASTER_BYTES = 15 * 1024 * 1024;

function sanitizeSvg(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(
      /(href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi,
      "",
    );
}

function buildSafeFilename(originalName: string): { filename: string; ext: string } {
  const lower = originalName.trim().toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  const ext = dotIdx >= 0 ? lower.slice(dotIdx) : "";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new BadRequestError(
      "Unsupported file type. Allowed formats: JPG, JPEG, PNG, WEBP, GIF, AVIF, SVG.",
    );
  }

  const baseRaw = (dotIdx >= 0 ? originalName.slice(0, dotIdx) : originalName)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  const safeBase = baseRaw.length > 0 && /^[a-z0-9]/.test(baseRaw) ? baseRaw : "media";
  const suffix = crypto.randomUUID().slice(0, 8);
  const filename = `${safeBase}-${suffix}${ext}`;

  if (!FILENAME.test(filename)) {
    throw new BadRequestError("Could not generate a valid media filename.");
  }

  return { filename, ext };
}

function contentTypeForExt(ext: string, fileType: string): string {
  switch (ext) {
    case ".svg":
      return "image/svg+xml";
    case ".webp":
      return "image/webp";
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".gif":
      return "image/gif";
    case ".avif":
      return "image/avif";
    default:
      return fileType || "application/octet-stream";
  }
}

const deleteParamsSchema = z.object({
  entity: z.string().regex(SEGMENT),
  id: z.string().regex(ENTITY_ID),
  filename: z.string().regex(FILENAME),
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

    if (!SEGMENT.test(entity)) {
      throw new BadRequestError("Invalid entity folder name.");
    }
    if (!ENTITY_ID.test(entityId)) {
      throw new BadRequestError("Invalid entityId format.");
    }

    const { filename, ext } = buildSafeFilename(rawFile.name || "upload.webp");
    const isSvg = ext === ".svg";
    const maxBytes = isSvg ? MAX_SVG_BYTES : MAX_RASTER_BYTES;

    if (rawFile.size <= 0) {
      throw new BadRequestError("Uploaded file is empty.");
    }
    if (rawFile.size > maxBytes) {
      throw new BadRequestError(
        `File exceeds maximum allowed size (${isSvg ? "2 MB for SVG" : "15 MB"}).`,
      );
    }

    const key = `${entity}/${entityId}/${filename}`;
    const contentType = contentTypeForExt(ext, rawFile.type);

    if (isSvg) {
      const rawText = await rawFile.text();
      const cleaned = sanitizeSvg(rawText);
      await c.var.services.media.put(key, cleaned, {
        httpMetadata: { contentType },
      });
    } else {
      const buffer = await rawFile.arrayBuffer();
      await c.var.services.media.put(key, buffer, {
        httpMetadata: { contentType },
      });
    }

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
