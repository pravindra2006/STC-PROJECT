import { useMemo, useRef, useState, type RefObject } from "react";
import { StateBanner } from "@/components/ui/StateFeedback";
import {
  ReviewCard,
  type ReviewCardItem,
  ReviewPhotoDialog,
  WriteReviewForm,
} from "@/features/reviews";
import styles from "./CatalogReviewsSection.module.css";

export interface CatalogReviewEntry {
  id?: string;
  author: string;
  quote: string;
  rating?: number;
  productLabel?: string;
  dateLabel?: string | null;
  isVerified?: boolean;
  roleLabel?: string | null;
  photoImage?: string;
}

export interface CatalogReviewsSectionProps {
  heading: string;
  productId?: string;
  allowWrite?: boolean;
  subjectLabel?: string;
  tabs: readonly string[];
  reviews: readonly CatalogReviewEntry[];
  activeTab: string;
  onSelectTab: (tab: string) => void;
  sectionRef?: RefObject<HTMLElement | null>;
}

export function CatalogReviewsSection({
  heading,
  productId,
  allowWrite = true,
  subjectLabel,
  tabs,
  reviews,
  activeTab,
  onSelectTab,
  sectionRef,
}: CatalogReviewsSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activePhoto, setActivePhoto] = useState<{
    photoUrl: string;
    review: ReviewCardItem;
  } | null>(null);

  const visibleReviews = useMemo(() => {
    const filtered =
      activeTab === "All"
        ? reviews
        : reviews.filter((r) => r.productLabel === activeTab);
    return [...filtered].sort(
      (a, b) => Number(Boolean(b.photoImage)) - Number(Boolean(a.photoImage)),
    );
  }, [reviews, activeTab]);

  const scrollByStep = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.7, behavior: "smooth" });
  };

  const resolvedTitle =
    activeTab === "All" ? heading : `What ${activeTab} buyers say`;

  return (
    <section
      ref={sectionRef}
      id="reviews"
      className={styles.section}
      aria-labelledby="catalog-reviews-heading"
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

      <h2 id="catalog-reviews-heading">{resolvedTitle}</h2>

      {tabs.length > 1 ? (
        <div className={styles.tabs}>
          {tabs.map((tab) => {
            const pressed = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                aria-pressed={pressed}
                onClick={(e) => {
                  onSelectTab(tab);
                  e.currentTarget.scrollIntoView({
                    inline: "nearest",
                    block: "nearest",
                    behavior: "smooth",
                  });
                  if (trackRef.current) trackRef.current.scrollLeft = 0;
                }}
              >
                {tab}
              </button>
            );
          })}
        </div>
      ) : null}

      {allowWrite ? (
        <div style={{ maxWidth: 680, margin: "0 auto 18px" }}>
          <WriteReviewForm
            productId={productId}
            subjectLabel={activeTab === "All" ? subjectLabel || heading : activeTab}
          />
        </div>
      ) : null}

      {visibleReviews.length === 0 ? (
        <StateBanner
          variant="info"
          prominence="exaggerated"
          title={`No reviews yet for ${activeTab === "All" ? "this collection" : activeTab}`}
          description="Try viewing all reviews or publish the first one above."
          actionLabel={activeTab !== "All" ? "Show all reviews" : undefined}
          onAction={activeTab !== "All" ? () => onSelectTab("All") : undefined}
        />
      ) : (
        <div ref={trackRef} className={styles.strip}>
          {visibleReviews.map((review, idx) => {
            const cardItem: ReviewCardItem = {
              id:
                review.id ??
                `${review.productLabel ?? ""}-${review.author}-${idx}-${review.quote.slice(0, 14)}`,
              username: review.author,
              rating: review.rating ?? 5,
              message: review.quote,
              attachedImageUrl: review.photoImage ?? null,
              attachedImageAlt: review.photoImage
                ? `${review.author}, customer photo`
                : null,
              productLabel: review.productLabel,
              dateLabel: review.dateLabel,
              isVerified: review.isVerified,
              roleLabel: review.roleLabel,
            };
            return (
              <ReviewCard
                key={cardItem.id}
                variant="compact"
                review={cardItem}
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
