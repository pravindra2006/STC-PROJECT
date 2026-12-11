import imageCompression from "browser-image-compression";

export type CompressImageOptions = {
  maxWidthOrHeight?: number;
  maxSizeMB?: number;
  initialQuality?: number;
};

/**
 * Client-side image resize + WebP compression using `browser-image-compression`
 * (Web Worker when available) shared across Admin CMS media uploads and Storefront review photos.
 */
export async function compressImageForUpload(
  file: File,
  options: CompressImageOptions = {},
): Promise<File> {
  if (file.type === "image/svg+xml" || !file.type.startsWith("image/")) {
    return file;
  }

  const maxWidthOrHeight = options.maxWidthOrHeight ?? 1920;
  const maxSizeMB = options.maxSizeMB ?? 1.2;
  const initialQuality = options.initialQuality ?? 0.84;

  try {
    const compressed = await imageCompression(file, {
      maxSizeMB,
      maxWidthOrHeight,
      initialQuality,
      fileType: "image/webp",
      useWebWorker: true,
    });
    const baseName = file.name.replace(/\.[^/.]+$/, "");
    return new File([compressed], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}
