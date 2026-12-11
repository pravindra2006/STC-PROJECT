import clsx from "clsx";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { ImagePlaceholderIcon } from "../AdminIcons";
import styles from "./AdminShared.module.css";

export function AdminTabHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className={styles.tabHeader}>
      <div>
        <h2 className={styles.tabHeaderTitle}>{title}</h2>
        {description ? <p className={styles.tabHeaderDesc}>{description}</p> : null}
      </div>
      {actions ? <div className={styles.tabHeaderActions}>{actions}</div> : null}
    </div>
  );
}

export function AdminThumbnailCell({
  src,
  alt = "Thumbnail",
  entity,
  entityId,
}: {
  src?: string | null;
  alt?: string;
  entity?: string;
  entityId?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = resolveDisplayMediaUrl(src, entity, entityId);
  const hasError = Boolean(url) && failedUrl === url;

  return (
    <div className={styles.thumbnail}>
      {url && !hasError ? (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <ImagePlaceholderIcon size={18} />
      )}
    </div>
  );
}

export function AdminToggleCheckbox({
  label,
  hint,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className={styles.checkboxLabel} title={hint}>
      <input
        type="checkbox"
        className={styles.checkboxInput}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
      />
      <span>{label}</span>
    </label>
  );
}

export function AdminTableActions({
  onEdit,
  onDelete,
  onView,
  editLabel = "Edit",
  deleteLabel = "Delete",
  viewLabel = "View",
}: {
  onEdit?: () => void;
  onDelete?: () => void;
  onView?: () => void;
  editLabel?: string;
  deleteLabel?: string;
  viewLabel?: string;
}) {
  return (
    <div className={styles.actionGroup}>
      {onView ? (
        <button
          type="button"
          className={clsx(styles.btnAction, styles.btnView)}
          onClick={onView}
        >
          {viewLabel}
        </button>
      ) : null}
      {onEdit ? (
        <button
          type="button"
          className={clsx(styles.btnAction, styles.btnEdit)}
          onClick={onEdit}
        >
          {editLabel}
        </button>
      ) : null}
      {onDelete ? (
        <button
          type="button"
          className={clsx(styles.btnAction, styles.btnDelete)}
          onClick={onDelete}
        >
          {deleteLabel}
        </button>
      ) : null}
    </div>
  );
}

export function AdminPaginationBar({
  total,
  page,
  limit = 10,
  onChange,
}: {
  total: number;
  page: number;
  limit?: number;
  onChange: (nextPage: number) => void;
}) {
  if (total <= 0) {
    return (
      <div className={styles.paginationBar}>
        <span className={styles.paginationInfo}>No matching records found</span>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className={styles.paginationBar}>
      <span className={styles.paginationInfo}>
        Showing {start}–{end} of {total}
      </span>
      <div className={styles.paginationControls}>
        <button
          type="button"
          className={clsx(styles.btnAction, styles.btnEdit)}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>
        <span className={styles.paginationInfo}>
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          className={clsx(styles.btnAction, styles.btnEdit)}
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export function AdminTableSkeleton({
  rows = 5,
  cols = 5,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r}>
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c}>
              <div
                className={styles.skeleton}
                style={{ height: c === 0 ? 40 : 18, width: "85%" }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.emptyState}>
      <h3 className={styles.emptyStateTitle}>{title}</h3>
      {description ? <p style={{ margin: "0 0 1rem" }}>{description}</p> : null}
      {action}
    </div>
  );
}

export function AdminChipListInput({
  label,
  values,
  onChange,
  placeholder = "Type value and press Add",
  hint,
  fullWidth = false,
}: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  hint?: string;
  fullWidth?: boolean;
}) {
  const [draft, setDraft] = useState("");

  const addDraft = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!values.includes(clean)) {
      onChange([...values, clean]);
    }
    setDraft("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addDraft();
    }
  };

  return (
    <div className={clsx(styles.field, fullWidth && styles.fullSpan)}>
      <label className={styles.fieldLabel}>{label}</label>
      <div className={styles.chipInputWrap}>
        {values.length > 0 ? (
          <div className={styles.chipList}>
            {values.map((item, idx) => (
              <span key={`${item}-${idx}`} className={styles.chip}>
                <span>{item}</span>
                <button
                  type="button"
                  className={styles.chipRemoveBtn}
                  onClick={() => onChange(values.filter((_, i) => i !== idx))}
                  aria-label={`Remove ${item}`}
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        ) : null}

        <div className={styles.chipEntryRow}>
          <input
            type="text"
            className={styles.input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
          />
          <button type="button" className={styles.btnSecondary} onClick={addDraft}>
            Add
          </button>
        </div>
      </div>
      {hint ? <span className={styles.fieldHint}>{hint}</span> : null}
    </div>
  );
}

export function AdminSectionGuide({
  title,
  summary,
  steps,
  actionLabel,
  onAction,
}: {
  title: string;
  summary: string;
  steps?: readonly string[];
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <aside className={styles.guideCard} aria-label={title}>
      <div className={styles.guideHeader}>
        <div>
          <strong className={styles.guideTitle}>{title}</strong>
          <p className={styles.guideSummary}>{summary}</p>
        </div>
        {actionLabel && onAction ? (
          <button type="button" className={styles.btnSecondary} onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
      </div>
      {steps && steps.length > 0 ? (
        <ol className={styles.guideSteps}>
          {steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      ) : null}
    </aside>
  );
}
