import styles from "./feedback.module.css";

export function LoadingFallback() {
  return (
    <div className={styles.center} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden />
      <span className="visually-hidden">Loading…</span>
    </div>
  );
}
