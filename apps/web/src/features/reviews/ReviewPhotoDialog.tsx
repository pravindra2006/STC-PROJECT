import { useEffect } from "react";
import type { ReviewCardItem } from "./ReviewCard";
import styles from "./ReviewCard.module.css";

interface ReviewPhotoDialogProps {
  photoUrl: string;
  review: ReviewCardItem;
  onClose: () => void;
}

export function ReviewPhotoDialog({
  photoUrl,
  review,
  onClose,
}: ReviewPhotoDialogProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const stars = Math.max(1, Math.min(5, Math.round(review.rating)));

  return (
    <div
      className={styles.lightboxBackdrop}
      role="dialog"
      aria-modal="true"
      aria-label={`Review photo by ${review.username}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.lightboxCard}>
        <button
          type="button"
          className={styles.lightboxClose}
          aria-label="Close preview"
          onClick={onClose}
        >
          ×
        </button>
        <img
          className={styles.lightboxImg}
          src={photoUrl}
          alt={review.attachedImageAlt || `Customer photo by ${review.username}`}
        />
        <div className={styles.lightboxBody}>
          <span className={styles.stars} aria-label={`${stars} out of 5 stars`}>
            {"★".repeat(stars)}
          </span>
          <p className={styles.message} style={{ marginTop: 6 }}>
            “{review.message}”
          </p>
          <p className={styles.subMeta} style={{ marginTop: 6 }}>
            {review.username}
            {review.dateLabel ? ` · ${review.dateLabel}` : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
