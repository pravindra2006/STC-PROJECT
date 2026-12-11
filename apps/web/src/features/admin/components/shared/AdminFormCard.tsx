import clsx from "clsx";
import type { FormEvent, ReactNode, Ref } from "react";
import styles from "./AdminShared.module.css";

interface AdminFormCardProps {
  formRef?: Ref<HTMLDivElement>;
  isEditing: boolean;
  editingLabel?: string;
  addTitle: string;
  editTitle: string;
  submitLabel?: string;
  isSubmitting?: boolean;
  onCancel: () => void;
  onSubmit: (e: FormEvent) => void;
  preview?: ReactNode;
  children: ReactNode;
}

export function AdminFormCard({
  formRef,
  isEditing,
  editingLabel,
  addTitle,
  editTitle,
  submitLabel,
  isSubmitting = false,
  onCancel,
  onSubmit,
  preview,
  children,
}: AdminFormCardProps) {
  return (
    <div ref={formRef} className={styles.formCard}>
      {isEditing ? (
        <div className={styles.editingBanner}>
          <span>
            {editingLabel ? `Editing: ${editingLabel}` : "Editing existing record"}
          </span>
          <button type="button" className={styles.btnSecondary} onClick={onCancel}>
            New Entry Instead
          </button>
        </div>
      ) : null}

      <h3 className={styles.formTitle}>{isEditing ? editTitle : addTitle}</h3>

      <form onSubmit={onSubmit} style={{ width: "100%", minWidth: 0 }}>
        <div className={styles.formGrid}>{children}</div>

        <div className={styles.formFooter}>
          <div className={styles.formSubmitGroup}>
            <button type="submit" className={styles.btnPrimary} disabled={isSubmitting}>
              {isSubmitting
                ? "Saving…"
                : submitLabel || (isEditing ? "Update Changes" : "Create Item")}
            </button>
            {isEditing ? (
              <button
                type="button"
                className={clsx(styles.btnCancel)}
                onClick={onCancel}
                disabled={isSubmitting}
              >
                Cancel Editing
              </button>
            ) : null}
          </div>

          {preview ? (
            <div className={styles.previewBox}>
              <h4 className={styles.previewLabel}>Live Preview</h4>
              {preview}
            </div>
          ) : null}
        </div>
      </form>
    </div>
  );
}
