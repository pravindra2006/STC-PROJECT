import { useState, type FormEvent } from "react";
import { ModalDialog, ModalDialogClose } from "@/components/ui/ModalDialog";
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

  return (
    <ModalDialog
      open={config.isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={heading}
      variant="center"
      overlayClassName={styles.modalOverlay}
      cardClassName={styles.modalCard}
    >
      <div className={styles.modalHeader}>
        <h3 id="admin-dialog-title" className={styles.modalTitle}>
          {heading}
        </h3>
        <ModalDialogClose asChild>
          <button
            type="button"
            className={styles.modalCloseBtn}
            aria-label="Close dialog"
          >
            &times;
          </button>
        </ModalDialogClose>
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
              <ModalDialogClose asChild>
                <button type="button" className={styles.btnSecondary}>
                  Cancel
                </button>
              </ModalDialogClose>
              <button type="submit" className={styles.btnPrimary}>
                Submit
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.modalActions}>
            {config.type === "confirm" && (
              <ModalDialogClose asChild>
                <button type="button" className={styles.btnSecondary}>
                  Cancel
                </button>
              </ModalDialogClose>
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
    </ModalDialog>
  );
}
