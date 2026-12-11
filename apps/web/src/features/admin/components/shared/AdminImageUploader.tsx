import clsx from "clsx";
import { useState, type ChangeEvent, type DragEvent } from "react";
import { resolveDisplayMediaUrl } from "@/lib/media";
import {
  deleteAdminMediaByUrl,
  toAdminErrorMessage,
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
}: AdminImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewUrl = resolveDisplayMediaUrl(value, entity, entityId);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const validation = validateAdminImageFile(file);
    if (!validation.valid) {
      setErrorMsg(validation.error ?? "Invalid file format");
      return;
    }

    setErrorMsg(null);
    setIsUploading(true);
    try {
      const uploaded = await uploadAdminMedia(entity, entityId, file);
      onChange(uploaded.url);
    } catch (err) {
      setErrorMsg(toAdminErrorMessage(err));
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
    onChange("");
    if (current.startsWith("/api/media/")) {
      await deleteAdminMediaByUrl(current).catch(() => {});
    }
  };

  return (
    <div className={clsx(styles.field, fullWidth && styles.fullSpan)}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.4rem",
        }}
      >
        <label className={styles.fieldLabel}>
          {label}{" "}
          {required ? <span style={{ color: "var(--color-danger)" }}>*</span> : null}
        </label>
        {recommendedSize ? (
          <span className={clsx(styles.badge, styles.badgeGold)}>
            Recommended: {recommendedSize}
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
              title="Remove image"
            >
              &times;
            </button>
          </div>
        ) : null}

        <label
          className={clsx(
            styles.uploaderDropzone,
            isDragging && styles.uploaderDropzoneActive,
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
            {isUploading ? "Uploading…" : value ? "Replace Image" : "Upload to R2"}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/svg+xml,.svg"
            disabled={isUploading}
            onChange={(e) => void handleInputChange(e)}
            style={{ display: "none" }}
          />
        </label>

        <div className={styles.uploaderUrlBar}>
          <input
            type="text"
            className={styles.input}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/assets/... or /api/media/..."
            aria-label={`${label} URL or path`}
          />
        </div>
      </div>

      {hint ? <span className={styles.fieldHint}>{hint}</span> : null}
      {errorMsg ? <span className={styles.fieldError}>{errorMsg}</span> : null}
    </div>
  );
}
