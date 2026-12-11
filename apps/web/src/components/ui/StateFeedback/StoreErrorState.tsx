import { Link } from "react-router";
import styles from "./StateFeedback.module.css";

interface StoreErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  isRetrying?: boolean;
  secondaryHref?: string;
  secondaryLabel?: string;
}

export function StoreErrorState({
  title = "Unable to load this section",
  description = "We couldn't reach our storefront right now. Check your connection and try again.",
  onRetry,
  retryLabel = "Try again",
  isRetrying = false,
  secondaryHref = "/collections",
  secondaryLabel = "Browse collections",
}: StoreErrorStateProps) {
  return (
    <div
      role="alert"
      className={`${styles.statePageCard} ${styles.statePageError}`}
    >
      <div className={styles.statePageBadge} aria-hidden="true">
        !
      </div>
      <h1 className={styles.statePageTitle}>{title}</h1>
      <p className={styles.statePageDesc}>{description}</p>
      <div className={styles.statePageActions}>
        {onRetry ? (
          <button
            type="button"
            className={styles.primaryActionBtn}
            disabled={isRetrying}
            onClick={onRetry}
          >
            {isRetrying ? "Retrying…" : retryLabel}
          </button>
        ) : null}
        {secondaryHref ? (
          <Link to={secondaryHref} className={styles.secondaryActionBtn}>
            {secondaryLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

interface StoreEmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
}

export function StoreEmptyState({
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
}: StoreEmptyStateProps) {
  return (
    <div role="status" className={styles.statePageCard}>
      <div className={styles.statePageBadge} aria-hidden="true">
        ✦
      </div>
      <h2 className={styles.statePageTitle}>{title}</h2>
      <p className={styles.statePageDesc}>{description}</p>
      {(actionLabel && onAction) || (actionLabel && actionHref) ? (
        <div className={styles.statePageActions}>
          {actionHref ? (
            <Link to={actionHref} className={styles.primaryActionBtn}>
              {actionLabel}
            </Link>
          ) : (
            <button
              type="button"
              className={styles.primaryActionBtn}
              onClick={onAction}
            >
              {actionLabel}
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
