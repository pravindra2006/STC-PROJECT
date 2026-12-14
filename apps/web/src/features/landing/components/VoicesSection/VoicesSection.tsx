import type { StorefrontHomeSectionConfig, StorefrontReview } from "@repo/shared";
import clsx from "clsx";
import { StarIcon } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./VoicesSection.module.css";

export function VoicesSection({
  sectionConfig,
  reviews,
  happyCustomersLabel,
  repeatCustomersLabel,
}: {
  sectionConfig?: StorefrontHomeSectionConfig;
  reviews: StorefrontReview[];
  happyCustomersLabel?: string | null;
  repeatCustomersLabel?: string | null;
}) {
  if (sectionConfig?.isVisible === false || reviews.length === 0) return null;

  return (
    <section className={clsx(base.sdl, styles.voices, base.belowFold)}>
      <div className={styles.bg} aria-hidden="true">
        <img
          src={resolveDisplayMediaUrl("/assets/landing/sd-home-mandir.png")}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className={clsx(base["sdl-w"], styles.wrap)}>
        <header className={base["sdl-head"]}>
          <div className={base["sdl-head__t"]}>
            {sectionConfig?.eyebrow ? (
              <p className={base["sdl-eb"]}>{sectionConfig.eyebrow}</p>
            ) : null}
            <h2 className={base["sdl-h"]}>
              {sectionConfig?.heading ?? "Homes that switched to bamboo-less"}
            </h2>
          </div>

          <div className={styles.stats}>
            {happyCustomersLabel ? (
              <div>
                <span className={clsx(base["sdl-d"], styles.statNum)}>
                  {happyCustomersLabel}
                </span>
                <span>happy customers</span>
              </div>
            ) : null}
            {repeatCustomersLabel ? (
              <div>
                <span className={clsx(base["sdl-d"], styles.statNum)}>
                  {repeatCustomersLabel}
                </span>
                <span>repeat families</span>
              </div>
            ) : null}
          </div>
        </header>

        <div className={styles.quotes}>
          {reviews.slice(0, 4).map((review) => {
            const initial = review.authorName.trim().charAt(0).toUpperCase() || "S";
            return (
              <figure key={review.id} className={styles.quote}>
                <div
                  className={styles.stars}
                  role="img"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <StarIcon key={idx} className={base["sdl-star"]} />
                  ))}
                </div>
                <blockquote>“{review.title ? `${review.title}. ` : ""}{review.body}”</blockquote>
                <figcaption>
                  <span className={styles.initial} aria-hidden="true">
                    {initial}
                  </span>
                  <div>
                    <b>{review.authorName}</b>
                    <span>
                      {review.authorCity ?? "India"}
                      {review.productName ? ` · ${review.productName}` : ""}
                    </span>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
