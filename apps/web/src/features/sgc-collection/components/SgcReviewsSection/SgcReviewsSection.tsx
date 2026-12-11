import { useMemo, useRef, useState, type RefObject } from "react";
import { StateBanner } from "@/components/ui/StateFeedback";
import {
  ReviewCard,
  type ReviewCardItem,
  ReviewPhotoDialog,
  WriteReviewForm,
} from "@/features/reviews";
import type { SgcReviewItem } from "../../types";
import styles from "./SgcReviewsSection.module.css";

interface SgcReviewsSectionProps {
  heading: string;
  categorySlug?: string;
  categories: readonly string[];
  items: readonly SgcReviewItem[];
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  sectionRef?: RefObject<HTMLElement | null>;
}

export function SgcReviewsSection({
  heading,
  categorySlug,
  categories,
  items,
  activeCategory,
  onSelectCategory,
  sectionRef,
}: SgcReviewsSectionProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [activePhoto, setActivePhoto] = useState<{
    photoUrl: string;
    review: ReviewCardItem;
  } | null>(null);

  const visibleReviews = useMemo(() => {
    const filtered =
      activeCategory === "All"
        ? items
        : items.filter((r) => r.productName === activeCategory);
    if (activeCategory === "All") {
      return [...filtered].sort(
        (a, b) => Number(Boolean(b.photo)) - Number(Boolean(a.photo)),
      );
    }
    return filtered;
  }, [items, activeCategory]);

  const scrollStrip = (dir: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  const titleText =
    activeCategory === "All" ? heading : `What ${activeCategory} buyers say`;

  return (
    <section ref={sectionRef} className={styles.section} id="reviews">
      {visibleReviews.length > 0 ? (
        <div className={styles.arrows}>
          <button type="button" aria-label="Back" onClick={() => scrollStrip(-1)}>
            ‹
          </button>
          <button type="button" aria-label="Next" onClick={() => scrollStrip(1)}>
            ›
          </button>
        </div>
      ) : null}

      <h2>{titleText}</h2>

      {categories.length > 1 ? (
        <div className={styles.tabs}>
          {["All", ...categories].map((cat) => {
            const pressed = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={pressed}
                onClick={(e) => {
                  onSelectCategory(cat);
                  e.currentTarget.scrollIntoView({
                    inline: "center",
                    block: "nearest",
                    behavior: "smooth",
                  });
                  if (stripRef.current) stripRef.current.scrollLeft = 0;
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      ) : null}

      {categorySlug ? (
        <div style={{ maxWidth: 680, margin: "0 auto 18px" }}>
          <WriteReviewForm
            categorySlug={categorySlug}
            subjectLabel={activeCategory === "All" ? heading : activeCategory}
          />
        </div>
      ) : null}

      {visibleReviews.length === 0 ? (
        <StateBanner
          variant="info"
          prominence="exaggerated"
          title={`No reviews yet for ${activeCategory === "All" ? "this collection" : activeCategory}`}
          description="Try viewing all reviews or publish the first one above."
          actionLabel={activeCategory !== "All" ? "Show all reviews" : undefined}
          onAction={activeCategory !== "All" ? () => onSelectCategory("All") : undefined}
        />
      ) : (
        <div ref={stripRef} className={styles.strip}>
          {visibleReviews.map((review, idx) => {
            const cardItem: ReviewCardItem = {
              id:
                review.id ??
                `${review.productName}-${review.author}-${idx}-${review.quote.slice(0, 14)}`,
              username: review.author,
              rating: review.rating ?? 5,
              message: review.quote,
              attachedImageUrl: review.photo ?? null,
              attachedImageAlt: review.photo
                ? `${review.author}, customer photo`
                : null,
              productLabel: review.productName,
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
