import { BadRequestError, PayloadTooLargeError } from "../errors/app-error.ts";

export const MEDIA_SEGMENT_RE = /^[a-z0-9][a-z0-9-]*$/;
export const MEDIA_ENTITY_ID_RE = /^[\w-]+$/;
export const MEDIA_FILENAME_RE = /^[\w][\w.-]*\.[a-z0-9]+$/i;

export function sanitizeSvg(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(
      /(href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi,
      "",
    );
}

export function contentTypeForExtension(ext: string, fallbackType?: string): string {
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
      return fallbackType || "application/octet-stream";
  }
}

async function computeContentHashHex(data: ArrayBuffer | string): Promise<string> {
  const bytes =
    typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 6)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function prepareValidatedMediaUpload(opts: {
  file: File;
  allowedExtensions: readonly string[];
  allowedMimeTypes?: readonly string[];
  maxBytesForExt: (ext: string) => number;
  defaultFilename?: string;
  fallbackBase?: string;
  unsupportedMessage: string;
}): Promise<{
  filename: string;
  ext: string;
  contentType: string;
  payload: ArrayBuffer | string;
}> {
  const rawName = opts.file.name || opts.defaultFilename || "upload.webp";
  const lower = rawName.trim().toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  const ext = dotIdx >= 0 ? lower.slice(dotIdx) : "";

  if (!opts.allowedExtensions.includes(ext)) {
    throw new BadRequestError(opts.unsupportedMessage);
  }

  if (opts.file.size <= 0) {
    throw new BadRequestError("Uploaded file is empty.");
  }

  const maxBytes = opts.maxBytesForExt(ext);
  if (opts.file.size > maxBytes) {
    const mb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    throw new PayloadTooLargeError(`File exceeds maximum allowed size (${mb} MB).`);
  }

  if (
    opts.allowedMimeTypes &&
    opts.file.type &&
    !opts.allowedMimeTypes.includes(opts.file.type.toLowerCase())
  ) {
    throw new BadRequestError(opts.unsupportedMessage);
  }

  const baseRaw = (dotIdx >= 0 ? rawName.slice(0, dotIdx) : rawName)
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 44);
  const safeBase =
    baseRaw.length > 0 && /^[a-z0-9]/.test(baseRaw)
      ? baseRaw
      : (opts.fallbackBase ?? "media");

  const isSvg = ext === ".svg";
  const payload = isSvg ? sanitizeSvg(await opts.file.text()) : await opts.file.arrayBuffer();
  const hashSuffix = await computeContentHashHex(payload);
  const filename = `${safeBase}-${hashSuffix}${ext}`;

  if (!MEDIA_FILENAME_RE.test(filename)) {
    throw new BadRequestError("Could not generate a valid media filename.");
  }

  return {
    filename,
    ext,
    contentType: contentTypeForExtension(ext, opts.file.type),
    payload,
  };
}
