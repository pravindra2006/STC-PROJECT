import { useMemo, useRef, useState, type RefObject } from "react";
import { StateBanner } from "@/components/ui/StateFeedback";
import {
  ReviewCard,
  type ReviewCardItem,
  ReviewPhotoDialog,
  WriteReviewForm,
} from "@/features/reviews";
import type { BuyerReviewEntry, ScentName } from "../../types";
import styles from "./BuyerReviewsSection.module.css";

interface BuyerReviewsSectionProps {
  heading?: string;
  categorySlug?: string;
  subjectLabel?: string;
  reviewsByScent: Readonly<Record<string, readonly BuyerReviewEntry[]>>;
  reviewTabs: readonly string[];
  activeScent: "All" | ScentName;
  onSelectScent: (scent: "All" | ScentName) => void;
  sectionRef?: RefObject<HTMLElement | null>;
}

export function BuyerReviewsSection({
  heading,
  categorySlug,
  subjectLabel = "Bambooless Incense Sticks",
  reviewsByScent,
  reviewTabs,
  activeScent,
  onSelectScent,
  sectionRef,
}: BuyerReviewsSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [activePhoto, setActivePhoto] = useState<{
    photoUrl: string;
    review: ReviewCardItem;
  } | null>(null);

  const scentOrder = useMemo(
    () => reviewTabs.filter((tab) => tab !== "All"),
    [reviewTabs],
  );

  const visibleReviews = useMemo(() => {
    if (activeScent !== "All") {
      return [...(reviewsByScent[activeScent] ?? [])].sort(
        (a, b) => Number(Boolean(b.photoImage)) - Number(Boolean(a.photoImage)),
      );
    }

    const maxLen = scentOrder.reduce(
      (max, scent) => Math.max(max, reviewsByScent[scent]?.length ?? 0),
      0,
    );
    const interleaved: BuyerReviewEntry[] = [];
    for (let i = 0; i < maxLen; i += 1) {
      for (const scent of scentOrder) {
        const entry = reviewsByScent[scent]?.[i];
        if (entry) interleaved.push(entry);
      }
    }
    return interleaved.sort(
      (a, b) => Number(Boolean(b.photoImage)) - Number(Boolean(a.photoImage)),
    );
  }, [activeScent, reviewsByScent, scentOrder]);

  const scrollByStep = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      id="reviews"
      className={styles.section}
      aria-labelledby="reviews-heading"
    >
      {visibleReviews.length > 0 ? (
        <div className={styles.arrows}>
          <button type="button" aria-label="Back" onClick={() => scrollByStep(-1)}>
            ‹
          </button>
          <button type="button" aria-label="Next" onClick={() => scrollByStep(1)}>
            ›
          </button>
        </div>
      ) : null}

      <h2 id="reviews-heading">
        {activeScent === "All"
          ? heading || "What buyers say"
          : `What ${activeScent} buyers say`}
      </h2>

      {reviewTabs.length > 1 ? (
        <div ref={tabsRef} className={styles.tabs}>
          {reviewTabs.map((scent) => {
            const pressed = activeScent === scent;
            return (
              <button
                key={scent}
                type="button"
                aria-pressed={pressed}
                onClick={(e) => {
                  onSelectScent(scent);
                  if (trackRef.current) trackRef.current.scrollLeft = 0;
                  e.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" });
                }}
              >
                {scent}
              </button>
            );
          })}
        </div>
      ) : null}

      {categorySlug ? (
        <div style={{ maxWidth: 680, margin: "0 auto 18px" }}>
          <WriteReviewForm
            categorySlug={categorySlug}
            subjectLabel={activeScent === "All" ? subjectLabel : activeScent}
          />
        </div>
      ) : null}

      {visibleReviews.length === 0 ? (
        <StateBanner
          variant="info"
          prominence="exaggerated"
          title={`No reviews yet for ${activeScent}`}
          description="Try viewing all scents or be the first to publish a review above."
          actionLabel={activeScent !== "All" ? "Show all scents" : undefined}
          onAction={activeScent !== "All" ? () => onSelectScent("All") : undefined}
        />
      ) : (
        <div ref={trackRef} className={styles.strip}>
          {visibleReviews.map((review, idx) => {
            const item: ReviewCardItem = {
              id: review.id ?? `${review.scent}-${review.author}-${idx}`,
              username: review.author,
              rating: review.rating ?? 5,
              message: review.quote,
              attachedImageUrl: review.photoImage ?? null,
              attachedImageAlt: review.photoImage
                ? `${review.author}, customer photo`
                : null,
              productLabel: review.scent,
              dateLabel: review.dateLabel,
              isVerified: review.isVerified,
              roleLabel: review.roleLabel,
            };
            return (
              <ReviewCard
                key={item.id}
                variant="compact"
                review={item}
                className={styles.card}
                onOpenPhoto={(url, rv) => setActivePhoto({ photoUrl: url, review: rv })}
              />
            );
          })}
        </div>
      )}

      {activePhoto ? (
        <ReviewPhotoDialog
          photoUrl={activePhoto.photoUrl}
          review={activePhoto.review}
          onClose={() => setActivePhoto(null)}
        />
      ) : null}
    </section>
  );
}
