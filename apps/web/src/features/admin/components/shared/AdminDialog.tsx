import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import styles from "./AdminShared.module.css";

export interface AdminDialogState {
  isOpen: boolean;
  type: "alert" | "confirm" | "prompt";
  title?: string;
  message: string;
  defaultValue?: string;
  onConfirm: (value?: string) => void;
}

interface AdminDialogProps {
  config: AdminDialogState;
  onClose: () => void;
}

export function AdminDialog({ config, onClose }: AdminDialogProps) {
  if (!config.isOpen) return null;

  return (
    <AdminDialogContent
      key={`${config.type}-${config.defaultValue ?? ""}-${config.message}`}
      config={config}
      onClose={onClose}
    />
  );
}

function AdminDialogContent({ config, onClose }: AdminDialogProps) {
  const [inputValue, setInputValue] = useState(config.defaultValue ?? "");

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  const heading =
    config.title ??
    (config.type === "confirm"
      ? "Confirm Action"
      : config.type === "prompt"
        ? "Input Required"
        : "Notice");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    config.onConfirm(inputValue);
    onClose();
  };

  return createPortal(
    <div className={styles.modalOverlay} onClick={onClose} role="presentation">
      <div
        className={styles.modalCard}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <h3 id="admin-dialog-title" className={styles.modalTitle}>
            {heading}
          </h3>
          <button
            type="button"
            className={styles.modalCloseBtn}
            onClick={onClose}
            aria-label="Close dialog"
          >
            &times;
          </button>
        </div>

        <div className={styles.modalBody}>
          <p style={{ margin: 0, lineHeight: 1.5 }}>{config.message}</p>

          {config.type === "prompt" ? (
            <form onSubmit={handleSubmit} className={styles.builderList}>
              <input
                type="text"
                autoFocus
                className={styles.input}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className={styles.btnPrimary}>
                  Submit
                </button>
              </div>
            </form>
          ) : (
            <div className={styles.modalActions}>
              {config.type === "confirm" && (
                <button type="button" className={styles.btnSecondary} onClick={onClose}>
                  Cancel
                </button>
              )}
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => {
                  config.onConfirm(inputValue);
                  onClose();
                }}
              >
                {config.type === "confirm" ? "Confirm" : "OK"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
