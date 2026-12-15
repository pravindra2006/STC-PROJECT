import clsx from "clsx";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { StateBanner } from "@/components/ui/StateFeedback";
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

export type AdminSkeletonColumnKind =
  | "thumb"
  | "title"
  | "badge"
  | "badges"
  | "text"
  | "number"
  | "actions";

const TEXT_CELL_WIDTHS = ["84%", "68%", "76%", "88%", "64%", "74%"] as const;
const SUB_CELL_WIDTHS = ["56%", "48%", "62%", "52%", "44%", "58%"] as const;

export function AdminTableSkeleton({
  rows = 5,
  cols = 5,
  columns,
}: {
  rows?: number;
  cols?: number;
  columns?: readonly AdminSkeletonColumnKind[];
}) {
  const effectiveColumns: readonly AdminSkeletonColumnKind[] =
    columns ??
    Array.from({ length: cols }, (_, idx) =>
      idx === cols - 1 ? "actions" : "text",
    );

  return (
    <>
      {Array.from({ length: rows }).map((_, r) => {
        const textW = TEXT_CELL_WIDTHS[r % TEXT_CELL_WIDTHS.length] ?? "76%";
        const subW = SUB_CELL_WIDTHS[r % SUB_CELL_WIDTHS.length] ?? "52%";

        return (
          <tr key={r} aria-hidden="true">
            {effectiveColumns.map((kind, c) => {
              switch (kind) {
                case "thumb":
                  return (
                    <td key={c}>
                      <div className={clsx(styles.skeleton, styles.skeletonThumb)} />
                    </td>
                  );
                case "title":
                  return (
                    <td key={c}>
                      <div className={styles.skeletonTitleStack}>
                        <div className={styles.skeleton} style={{ height: 15, width: textW }} />
                        <div className={styles.skeleton} style={{ height: 11, width: subW }} />
                      </div>
                    </td>
                  );
                case "badge":
                  return (
                    <td key={c}>
                      <div
                        className={clsx(styles.skeleton, styles.skeletonPill)}
                        style={{ height: 24, width: 78 + ((r + c) % 3) * 12 }}
                      />
                    </td>
                  );
                case "badges":
                  return (
                    <td key={c}>
                      <div className={styles.skeletonBadgeRow}>
                        <div
                          className={clsx(styles.skeleton, styles.skeletonPill)}
                          style={{ height: 22, width: 64 }}
                        />
                        <div
                          className={clsx(styles.skeleton, styles.skeletonPill)}
                          style={{ height: 22, width: 58 }}
                        />
                      </div>
                    </td>
                  );
                case "number":
                  return (
                    <td key={c}>
                      <div className={styles.skeleton} style={{ height: 15, width: 32 }} />
                    </td>
                  );
                case "actions":
                  return (
                    <td key={c}>
                      <div className={styles.skeletonActions}>
                        <div className={styles.skeleton} style={{ height: 29, width: 52 }} />
                        <div className={styles.skeleton} style={{ height: 29, width: 62 }} />
                      </div>
                    </td>
                  );
                case "text":
                default:
                  return (
                    <td key={c}>
                      <div className={styles.skeleton} style={{ height: 15, width: textW }} />
                    </td>
                  );
              }
            })}
          </tr>
        );
      })}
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

export function AdminFormSkeleton({ fields = 6 }: { fields?: number }) {
  return (
    <div className={styles.formCard} aria-busy="true" aria-label="Loading form details">
      <div
        className={styles.skeleton}
        style={{ width: 220, height: 22, marginBottom: "1.1rem" }}
        aria-hidden="true"
      />
      <div className={styles.formSkeletonGrid}>
        {Array.from({ length: fields }).map((_, idx) => (
          <div key={idx} className={styles.formSkeletonField} aria-hidden="true">
            <div className={styles.skeleton} style={{ width: 110, height: 13 }} />
            <div className={styles.skeleton} style={{ width: "100%", height: 40 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminQueryError({
  title = "Could not load records",
  description,
  onRetry,
  isRetrying = false,
}: {
  title?: string;
  description: string;
  onRetry: () => void;
  isRetrying?: boolean;
}) {
  return (
    <StateBanner
      variant="error"
      prominence="exaggerated"
      title={title}
      description={description}
      actionLabel={isRetrying ? "Retrying…" : "Retry"}
      onAction={onRetry}
    />
  );
}
