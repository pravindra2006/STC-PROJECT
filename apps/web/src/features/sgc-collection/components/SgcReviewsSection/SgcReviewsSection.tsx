import clsx from "clsx";
import { useMemo, useRef, type RefObject } from "react";
import type { SgcReviewItem } from "../../types";
import styles from "./SgcReviewsSection.module.css";

interface SgcReviewsSectionProps {
  heading: string;
  categories: readonly string[];
  items: readonly SgcReviewItem[];
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
  sectionRef?: RefObject<HTMLElement | null>;
}

export function SgcReviewsSection({
  heading,
  categories,
  items,
  activeCategory,
  onSelectCategory,
  sectionRef,
}: SgcReviewsSectionProps) {
  const stripRef = useRef<HTMLDivElement>(null);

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
      <div className={styles.arrows}>
        <button type="button" aria-label="Back" onClick={() => scrollStrip(-1)}>
          ‹
        </button>
        <button type="button" aria-label="Next" onClick={() => scrollStrip(1)}>
          ›
        </button>
      </div>

      <h2>{titleText}</h2>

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

      <div ref={stripRef} className={styles.strip}>
        {visibleReviews.map((review) => (
          <figure
            key={`${review.productName}-${review.author}-${review.quote.slice(0, 18)}`}
            className={clsx(styles.card, review.photo && styles.photoCard)}
          >
            {review.photo ? (
              <img
                src={review.photo}
                alt={`${review.author}, customer photo`}
                width={292}
                height={210}
                loading="lazy"
                decoding="async"
              />
            ) : null}
            <span className={styles.stars}>★★★★★</span>
            <p>“{review.quote}”</p>
            <figcaption>
              {review.author} · {review.productName}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
