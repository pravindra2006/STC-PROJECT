import clsx from "clsx";
import type { ReactNode } from "react";
import styles from "./StateFeedback.module.css";

export type StateBannerVariant =
  | "success"
  | "warning"
  | "error"
  | "invalid"
  | "info";

interface StateBannerProps {
  variant: StateBannerVariant;
  prominence?: "normal" | "exaggerated";
  title: string;
  description?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  onDismiss?: () => void;
  className?: string;
  role?: "status" | "alert";
}

const DEFAULT_ICONS: Record<StateBannerVariant, string> = {
  success: "✓",
  warning: "!",
  error: "!",
  invalid: "✕",
  info: "i",
};

const VARIANT_CLASSES: Record<StateBannerVariant, string | undefined> = {
  success: styles.variantSuccess,
  warning: styles.variantWarning,
  error: styles.variantError,
  invalid: styles.variantInvalid,
  info: styles.variantInfo,
};

export function StateBanner({
  variant,
  prominence = "normal",
  title,
  description,
  icon,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  onDismiss,
  className,
  role,
}: StateBannerProps) {
  const effectiveRole =
    role ?? (variant === "error" || variant === "invalid" ? "alert" : "status");

  return (
    <div
      role={effectiveRole}
      aria-live={effectiveRole === "alert" ? "assertive" : "polite"}
      className={clsx(
        styles.banner,
        prominence === "exaggerated" && styles.bannerExaggerated,
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      <span className={styles.bannerIcon} aria-hidden="true">
        {icon ?? DEFAULT_ICONS[variant]}
      </span>
      <div className={styles.bannerBody}>
        <p className={styles.bannerTitle}>{title}</p>
        {description ? <p className={styles.bannerDesc}>{description}</p> : null}
        {(actionLabel && onAction) || (secondaryActionLabel && onSecondaryAction) ? (
          <div className={styles.bannerActions}>
            {actionLabel && onAction ? (
              <button
                type="button"
                className={clsx(styles.bannerBtn, styles.bannerBtnPrimary)}
                onClick={onAction}
              >
                {actionLabel}
              </button>
            ) : null}
            {secondaryActionLabel && onSecondaryAction ? (
              <button
                type="button"
                className={styles.bannerBtn}
                onClick={onSecondaryAction}
              >
                {secondaryActionLabel}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          className={styles.bannerDismiss}
          aria-label="Dismiss message"
          onClick={onDismiss}
        >
          ×
        </button>
      ) : null}
    </div>
  );
}
