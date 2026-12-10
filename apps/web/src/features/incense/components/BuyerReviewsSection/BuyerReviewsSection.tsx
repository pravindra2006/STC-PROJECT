import clsx from "clsx";
import { useMemo, useRef, type RefObject } from "react";
import { BUYER_REVIEWS_BY_SCENT, REVIEW_SCENT_TABS } from "../../data/reviews";
import type { BuyerReviewEntry, ScentName } from "../../types";
import styles from "./BuyerReviewsSection.module.css";

interface BuyerReviewsSectionProps {
  activeScent: "All" | ScentName;
  onSelectScent: (scent: "All" | ScentName) => void;
  sectionRef?: RefObject<HTMLElement | null>;
}

const SCENT_ORDER: readonly ScentName[] = REVIEW_SCENT_TABS.filter(
  (tab): tab is ScentName => tab !== "All",
);

export function BuyerReviewsSection({
  activeScent,
  onSelectScent,
  sectionRef,
}: BuyerReviewsSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  const visibleReviews = useMemo(() => {
    if (activeScent !== "All") {
      return [...BUYER_REVIEWS_BY_SCENT[activeScent]].sort(
        (a, b) => Number(Boolean(b.photoImage)) - Number(Boolean(a.photoImage)),
      );
    }

    const interleaved: BuyerReviewEntry[] = [];
    for (let i = 0; i < 14; i += 1) {
      for (const scent of SCENT_ORDER) {
        const entry = BUYER_REVIEWS_BY_SCENT[scent][i];
        if (entry) interleaved.push(entry);
      }
    }
    return interleaved.sort(
      (a, b) => Number(Boolean(b.photoImage)) - Number(Boolean(a.photoImage)),
    );
  }, [activeScent]);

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
      <div className={styles.arrows}>
        <button type="button" aria-label="Back" onClick={() => scrollByStep(-1)}>
          ‹
        </button>
        <button type="button" aria-label="Next" onClick={() => scrollByStep(1)}>
          ›
        </button>
      </div>

      <h2 id="reviews-heading">
        {activeScent === "All" ? "What buyers say" : `What ${activeScent} buyers say`}
      </h2>

      <div ref={tabsRef} className={styles.tabs}>
        {REVIEW_SCENT_TABS.map((scent) => {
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

      <div ref={trackRef} className={styles.strip}>
        {visibleReviews.map((review, idx) => (
          <figure
            key={`${review.scent}-${review.author}-${idx}`}
            className={clsx(styles.card, review.photoImage && styles.photoCard)}
          >
            {review.photoImage ? (
              <img
                src={review.photoImage}
                alt={`${review.author}, customer photo`}
                width={292}
                height={210}
                loading="lazy"
                decoding="async"
              />
            ) : null}
            <span className={styles.stars} aria-hidden="true">
              ★★★★★
            </span>
            <p>“{review.quote}”</p>
            <figcaption>
              {review.author} · {review.scent}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
