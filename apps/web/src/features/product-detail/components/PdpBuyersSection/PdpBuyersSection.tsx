import { useState, type RefObject } from "react";
import type { PdpReviewItem, PdpUgcItem } from "../../types";
import styles from "./PdpBuyersSection.module.css";

interface PdpBuyersSectionProps {
  reviewsRef: RefObject<HTMLElement | null>;
  rating: string;
  reviewCount: number;
  highlightImages: readonly { src: string; alt: string }[];
  ugcItems: readonly PdpUgcItem[];
  ugcSummaryLabel: string;
  reviews: readonly PdpReviewItem[];
}

export function PdpBuyersSection({
  reviewsRef,
  rating,
  reviewCount,
  highlightImages,
  ugcItems,
  ugcSummaryLabel,
  reviews,
}: PdpBuyersSectionProps) {
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [showAllPhotos, setShowAllPhotos] = useState(false);

  const visibleUgc = showAllPhotos ? ugcItems : ugcItems.slice(0, 18);
  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 5);

  return (
    <>
      <section className={styles.sec}>
        <h2 className={styles.h2}>Real Sadhna.co buyers</h2>
        <div className={styles.buyers}>
          {highlightImages.map((card) => (
            <img
              key={card.src}
              src={card.src}
              alt={card.alt}
              width={420}
              height={684}
              loading="lazy"
              decoding="async"
            />
          ))}
          {visibleUgc.map((item) => (
            <figure key={item.image} className={styles.ug}>
              <div>
                <img
                  src={item.image}
                  alt={`Photo by ${item.author}`}
                  width={360}
                  height={340}
                  loading="lazy"
                  decoding="async"
                />
                <i role="img" aria-label="5 stars">
                  ★★★★★
                </i>
                <blockquote>{item.quote}</blockquote>
                <figcaption>
                  <b>{item.author}</b>
                  {item.productName}
                </figcaption>
              </div>
            </figure>
          ))}
        </div>
        <p className={styles.ugn}>{ugcSummaryLabel}</p>
        {!showAllPhotos && ugcItems.length > 18 ? (
          <button
            type="button"
            className={styles.moreBtn}
            onClick={() => setShowAllPhotos(true)}
          >
            Show all {ugcItems.length} buyer photos
          </button>
        ) : null}
      </section>

      <section ref={reviewsRef} className={styles.sec} id="reviews">
        <h2 className={styles.h2}>Customer reviews</h2>
        <p className={styles.rvh}>
          <span className={styles.st5} aria-hidden="true">
            ★★★★★
          </span>
          <span>
            {rating} · {reviewCount} verified reviews
          </span>
        </p>

        <div className={styles.rcs}>
          {visibleReviews.map((review) => (
            <figure key={`${review.author}-${review.date}`} className={styles.rc}>
              <span className={styles.rcStars} aria-label="5 stars">
                ★★★★★
              </span>
              <blockquote>“{review.body}”</blockquote>
              <figcaption>
                <span className={styles.av} aria-hidden="true">
                  {review.author.charAt(0).toUpperCase()}
                </span>
                <span>{review.author}</span>
                <span className={styles.revMeta}>{review.date}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {!showAllReviews && reviews.length > 5 ? (
          <button
            type="button"
            className={styles.moreBtn}
            onClick={() => setShowAllReviews(true)}
          >
            Read more reviews
          </button>
        ) : null}
      </section>
    </>
  );
}
