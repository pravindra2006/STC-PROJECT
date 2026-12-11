import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { clsx } from "clsx";
import styles from "./ModalDialog.module.css";

export type ModalDialogVariant =
  | "center"
  | "drawer-right"
  | "drawer-left"
  | "sheet"
  | "custom";

export interface ModalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  variant?: ModalDialogVariant;
  overlayClassName?: string;
  /** Applied to the outer Radix Dialog.Content (use with `variant="custom"`). */
  contentClassName?: string;
  /** Applied to an inner card container inside the positioned panel (prevents `position: relative` conflicts). */
  cardClassName?: string;
  hideVisuallyTitle?: boolean;
  children: ReactNode;
}

/**
 * Shared accessible modal & drawer primitive built on `@radix-ui/react-dialog`.
 * Provides automatic focus trap, body scroll lock, Escape key handling, and outside click dismissal.
 */
export function ModalDialog({
  open,
  onOpenChange,
  title,
  description,
  variant = "center",
  overlayClassName,
  contentClassName,
  cardClassName,
  hideVisuallyTitle = true,
  children,
}: ModalDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className={clsx(
            variant === "custom" ? undefined : styles.overlay,
            overlayClassName,
          )}
        />
        <Dialog.Content
          aria-describedby={description ? undefined : undefined}
          className={clsx(
            variant !== "custom" && styles.panel,
            variant === "center" && styles.center,
            variant === "drawer-right" && styles.drawerRight,
            variant === "drawer-left" && styles.drawerLeft,
            variant === "sheet" && styles.sheet,
            contentClassName,
          )}
        >
          <Dialog.Title className={hideVisuallyTitle ? "visually-hidden" : styles.title}>
            {title}
          </Dialog.Title>
          {description ? (
            <Dialog.Description className="visually-hidden">
              {description}
            </Dialog.Description>
          ) : null}
          {cardClassName ? <div className={cardClassName}>{children}</div> : children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export const ModalDialogClose = Dialog.Close;
