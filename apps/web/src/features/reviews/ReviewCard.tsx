import clsx from "clsx";
import { useState } from "react";
import { resolveDisplayMediaUrl } from "@/lib/media";
import styles from "./ReviewCard.module.css";

export interface ReviewCardItem {
  id: string;
  username: string;
  userInitial?: string | null;
  rating: number;
  message: string;
  attachedImageUrl?: string | null;
  attachedImageAlt?: string | null;
  attachedImageEntity?: string;
  attachedImageEntityId?: string;
  isVerified?: boolean;
  dateLabel?: string | null;
  productLabel?: string | null;
  roleLabel?: string | null;
}

interface ReviewCardProps {
  review: ReviewCardItem;
  variant?: "default" | "highlight" | "compact";
  className?: string;
  onOpenPhoto?: (photoUrl: string, review: ReviewCardItem) => void;
}

const QUOTE_COLLAPSE_THRESHOLD = 165;

export function ReviewCard({
  review,
  variant = "default",
  className,
  onOpenPhoto,
}: ReviewCardProps) {
  const [expanded, setExpanded] = useState(false);

  const clampedStars = Math.max(1, Math.min(5, Math.round(review.rating)));
  const isLong = review.message.length > QUOTE_COLLAPSE_THRESHOLD;
  const shownMessage =
    isLong && !expanded
      ? `${review.message.slice(0, QUOTE_COLLAPSE_THRESHOLD).trimEnd()}…`
      : review.message;

  const photoUrl = review.attachedImageUrl
    ? resolveDisplayMediaUrl(
        review.attachedImageUrl,
        review.attachedImageEntity ?? "reviews",
        review.attachedImageEntityId ?? review.id,
      )
    : "";

  const subParts = [review.productLabel, review.dateLabel, review.roleLabel]
    .filter((p): p is string => Boolean(p && p.trim()))
    .filter((v, idx, arr) => arr.indexOf(v) === idx)
    .slice(0, 2);

  const isTopBannerPhoto = variant === "highlight" || variant === "compact";

  return (
    <article
      className={clsx(
        styles.card,
        variant === "highlight" && styles.cardHighlight,
        variant === "compact" && styles.cardCompact,
        className,
      )}
    >
      <div className={styles.headerRow}>
        <span
          className={styles.stars}
          role="img"
          aria-label={`${clampedStars} out of 5 stars`}
        >
          <span>{"★".repeat(clampedStars)}</span>
          {clampedStars < 5 ? (
            <span className={styles.starsDim}>{"★".repeat(5 - clampedStars)}</span>
          ) : null}
        </span>

        {review.isVerified ? (
          <span className={styles.badge}>✓ Verified</span>
        ) : null}
      </div>

      {photoUrl && isTopBannerPhoto ? (
        <button
          type="button"
          className={clsx(
            styles.attachmentBtn,
            variant === "compact" && styles.attachmentCompact,
          )}
          aria-label={`View photo attached by ${review.username}`}
          onClick={() => onOpenPhoto?.(photoUrl, review)}
        >
          <img
            className={styles.attachmentImg}
            src={photoUrl}
            alt={review.attachedImageAlt || `Photo shared by ${review.username}`}
            loading="lazy"
            decoding="async"
          />
          {onOpenPhoto ? (
            <span className={styles.attachmentCaption}>Photo</span>
          ) : null}
        </button>
      ) : null}

      <div className={styles.bodyRow}>
        <div className={styles.bodyText}>
          <p className={styles.message}>“{shownMessage}”</p>
          {isLong ? (
            <button
              type="button"
              className={styles.expandBtn}
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          ) : null}
        </div>

        {photoUrl && !isTopBannerPhoto ? (
          <button
            type="button"
            className={styles.thumbBtn}
            aria-label={`View photo attached by ${review.username}`}
            onClick={() => onOpenPhoto?.(photoUrl, review)}
          >
            <img
              className={styles.thumbImg}
              src={photoUrl}
              alt={review.attachedImageAlt || `Photo shared by ${review.username}`}
              loading="lazy"
              decoding="async"
            />
          </button>
        ) : null}
      </div>

      <footer className={styles.footer}>
        <span className={styles.avatar} aria-hidden="true">
          {(review.userInitial || review.username.slice(0, 1)).toUpperCase()}
        </span>
        <div className={styles.authorMeta}>
          <span className={styles.username}>{review.username}</span>
          {subParts.length > 0 ? (
            <span className={styles.subMeta}>{subParts.join(" · ")}</span>
          ) : null}
        </div>
      </footer>
    </article>
  );
}
