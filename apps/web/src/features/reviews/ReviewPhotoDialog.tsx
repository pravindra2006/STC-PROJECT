import { ModalDialog, ModalDialogClose } from "@/components/ui/ModalDialog";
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
  const stars = Math.max(1, Math.min(5, Math.round(review.rating)));

  return (
    <ModalDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={`Review photo by ${review.username}`}
      variant="center"
      overlayClassName={styles.lightboxBackdrop}
      cardClassName={styles.lightboxCard}
    >
      <ModalDialogClose asChild>
        <button
          type="button"
          className={styles.lightboxClose}
          aria-label="Close preview"
        >
          ×
        </button>
      </ModalDialogClose>
      <img
        className={styles.lightboxImg}
        src={photoUrl}
        alt={review.attachedImageAlt || `Customer photo by ${review.username}`}
        loading="eager"
        decoding="async"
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
    </ModalDialog>
  );
}
