import clsx from "clsx";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ApiError } from "@/lib/api/errors";
import { compressImageForUpload } from "@/lib/image-compression";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  deleteAdminMediaByUrl,
  uploadAdminMedia,
  validateAdminImageFile,
} from "../../api";
import { UploadCloudIcon } from "../AdminIcons";
import styles from "./AdminShared.module.css";

interface AdminImageUploaderProps {
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  entity: string;
  entityId: string;
  recommendedSize?: string;
  required?: boolean;
  fullWidth?: boolean;
  hint?: string;
  invalid?: boolean;
  errorText?: string;
}

export function AdminImageUploader({
  label,
  value,
  onChange,
  entity,
  entityId,
  recommendedSize,
  required = false,
  fullWidth = false,
  hint,
  invalid = false,
  errorText,
}: AdminImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedFile, setLastFailedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const previewUrl = resolveDisplayMediaUrl(value, entity, entityId);
  const displayedError = errorMsg ?? errorText ?? null;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const validation = validateAdminImageFile(file);
    if (!validation.valid) {
      setLastFailedFile(null);
      setErrorMsg("Please choose a valid photo (JPG, PNG, WEBP, GIF, AVIF, or SVG under 15 MB).");
      return;
    }

    setErrorMsg(null);
    setLastFailedFile(null);
    setIsUploading(true);
    try {
      const prepared = await compressImageForUpload(file, {
        maxWidthOrHeight: 1920,
        maxSizeMB: 1.2,
      });
      const uploaded = await uploadAdminMedia(entity, entityId, prepared);
      onChange(uploaded.url);
    } catch (err) {
      setLastFailedFile(file);
      if (err instanceof ApiError && err.status === 429) {
        setErrorMsg("Too many uploads right now. Please wait a moment and retry.");
      } else {
        setErrorMsg("We couldn't upload this photo right now. Please retry or try a smaller image.");
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    await handleFile(file);
  };

  const handleDrop = async (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isUploading) return;
    await handleFile(e.dataTransfer.files?.[0]);
  };

  const handleClear = async () => {
    const current = value.trim();
    setErrorMsg(null);
    setLastFailedFile(null);
    onChange("");
    if (current.startsWith("/api/media/")) {
      await deleteAdminMediaByUrl(current).catch(() => {});
    }
  };

  return (
    <div className={clsx(styles.field, fullWidth && styles.fullSpan)}>
      <div className={styles.fieldLabelRow}>
        <label className={styles.fieldLabel}>
          {label}{" "}
          {required ? <span style={{ color: "var(--color-danger)" }}>*</span> : null}
        </label>
        {recommendedSize ? (
          <span className={clsx(styles.badge, styles.badgeGold)}>
            Best size: {recommendedSize}
          </span>
        ) : null}
      </div>

      <div className={styles.uploaderRow}>
        {previewUrl ? (
          <div className={styles.uploaderThumb}>
            <img src={previewUrl} alt={label} loading="lazy" decoding="async" />
            <button
              type="button"
              className={styles.uploaderRemoveBtn}
              onClick={() => void handleClear()}
              aria-label={`Remove ${label}`}
              title="Remove photo"
            >
              &times;
            </button>
          </div>
        ) : null}

        <label
          className={clsx(
            styles.uploaderDropzone,
            isDragging && styles.uploaderDropzoneActive,
            (invalid || Boolean(displayedError)) && styles.inputInvalid,
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => void handleDrop(e)}
        >
          <UploadCloudIcon size={16} />
          <span>
            {isUploading ? "Optimizing & uploading…" : value ? "Change Photo" : "Upload Photo"}
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,.svg"
            disabled={isUploading}
            onChange={(e) => void handleInputChange(e)}
            style={{ display: "none" }}
          />
        </label>

        <button
          type="button"
          className={styles.btnSecondary}
          style={{ fontSize: "0.8rem", padding: "0.45rem 0.75rem" }}
          onClick={() => setShowLinkInput((prev) => !prev)}
        >
          {showLinkInput ? "Hide link" : "Paste image link"}
        </button>

        {lastFailedFile ? (
          <button
            type="button"
            className={styles.btnSecondary}
            style={{ fontSize: "0.8rem", padding: "0.45rem 0.75rem" }}
            disabled={isUploading}
            onClick={() => void handleFile(lastFailedFile)}
          >
            Retry upload
          </button>
        ) : null}
      </div>

      {showLinkInput ? (
        <input
          type="text"
          className={clsx(styles.input, invalid && styles.inputInvalid)}
          value={value}
          onChange={(e) => {
            setErrorMsg(null);
            onChange(e.target.value);
          }}
          placeholder="Paste a photo link (optional if uploaded)"
          aria-label={`${label} image link`}
        />
      ) : null}

      {hint ? <span className={styles.fieldHint}>{hint}</span> : null}
      {displayedError ? <span className={styles.fieldError}>{displayedError}</span> : null}
    </div>
  );
}
