import clsx from "clsx";
import { useState } from "react";
import type { StorefrontReview } from "@repo/shared";
import { StateBanner } from "@/components/ui/StateFeedback";
import {
  ReviewCard,
  type ReviewCardItem,
  ReviewPhotoDialog,
  WriteReviewForm,
} from "@/features/reviews";
import { resolveDisplayMediaUrl } from "@/lib/media";
import styles from "./PdpBuyersSection.module.css";

type PdpBuyersSectionProps = {
  productId: string;
  productName: string;
  rating: number;
  reviewCount: number;
  reviews: StorefrontReview[];
  galleryReviews: StorefrontReview[];
};

function toReviewCardItem(r: StorefrontReview, productId: string): ReviewCardItem {
  const firstPhoto = r.mediaUrls[0] ?? null;
  const resolved = firstPhoto ? resolveDisplayMediaUrl(firstPhoto) : null;
  return {
    id: r.id,
    username: r.authorName,
    userInitial: r.authorName.trim().charAt(0).toUpperCase() || "S",
    rating: r.rating,
    message: r.title ? `${r.title} — ${r.body}` : r.body,
    attachedImageUrl: resolved,
    attachedImageAlt: resolved ? `${r.authorName} photo` : null,
    attachedImageEntity: "products",
    attachedImageEntityId: productId,
    isVerified: r.isVerifiedPurchase,
    dateLabel: r.variantLabel,
    productLabel: r.productName,
    roleLabel: r.authorCity,
  };
}

export function PdpBuyersSection({
  productId,
  productName,
  rating,
  reviewCount,
  reviews,
  galleryReviews,
}: PdpBuyersSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState<{
    photoUrl: string;
    review: ReviewCardItem;
  } | null>(null);

  const highlightReviews = galleryReviews
    .filter((r) => r.mediaUrls.length > 0)
    .slice(0, 12);

  const hasHighlights = highlightReviews.length > 0;
  const visibleReviews = expanded ? reviews : reviews.slice(0, 4);

  return (
    <>
      {hasHighlights ? (
        <section className={styles.sec}>
          <h2 className={styles.h2}>Real STC buyers</h2>
          <div className={styles.buyers}>
            {highlightReviews.map((item) => {
              const cardItem = toReviewCardItem(item, productId);
              return (
                <ReviewCard
                  key={item.id}
                  variant="highlight"
                  review={cardItem}
                  onOpenPhoto={(url, rv) => setActivePhoto({ photoUrl: url, review: rv })}
                />
              );
            })}
          </div>
        </section>
      ) : null}

      <section
        className={clsx(styles.sec, !hasHighlights && styles.secFull)}
        id="reviews"
      >
        <h2 className={styles.h2}>What {productName} buyers say</h2>

        <div className={styles.summaryRow}>
          <p className={styles.rvh}>
            <span className={styles.st5} aria-hidden="true">
              ★★★★★
            </span>
            <span>
              {rating.toFixed(1)} ·{" "}
              {reviewCount > 0 ? `${reviewCount} reviews` : `${reviews.length} reviews`}
            </span>
          </p>
          <button
            type="button"
            className={styles.writeTriggerBtn}
            aria-expanded={composerOpen}
            onClick={() => setComposerOpen((prev) => !prev)}
          >
            {composerOpen ? "Close review form" : "Write a review"}
          </button>
        </div>

        {composerOpen ? (
          <div style={{ maxWidth: 560, margin: "0 auto 14px" }}>
            <WriteReviewForm
              defaultOpen
              hideCollapsedTrigger
              productId={productId}
              subjectLabel={productName}
              onRequestClose={() => setComposerOpen(false)}
            />
          </div>
        ) : null}

        {visibleReviews.length > 0 ? (
          <div className={styles.rcs}>
            {visibleReviews.map((rv) => {
              const cardItem = toReviewCardItem(rv, productId);
              return (
                <ReviewCard
                  key={rv.id}
                  review={cardItem}
                  onOpenPhoto={(url, item) => setActivePhoto({ photoUrl: url, review: item })}
                />
              );
            })}
          </div>
        ) : (
          <StateBanner
            variant="info"
            prominence="normal"
            title="No written reviews yet"
            description={`Be the first to rate ${productName}, share your experience, and attach an optional photo.`}
            actionLabel={composerOpen ? undefined : "Write a review"}
            onAction={composerOpen ? undefined : () => setComposerOpen(true)}
          />
        )}

        {reviews.length > 4 && !expanded ? (
          <button
            type="button"
            className={styles.moreBtn}
            onClick={() => setExpanded(true)}
          >
            Show all {reviews.length} reviews
          </button>
        ) : null}
      </section>

      {activePhoto ? (
        <ReviewPhotoDialog
          photoUrl={activePhoto.photoUrl}
          review={activePhoto.review}
          onClose={() => setActivePhoto(null)}
        />
      ) : null}
    </>
  );
}
