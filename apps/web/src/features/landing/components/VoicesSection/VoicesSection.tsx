import clsx from "clsx";
import { StarIcon } from "@/features/storefront";
import { TESTIMONIALS } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./VoicesSection.module.css";

const FIVE_STARS = [0, 1, 2, 3, 4] as const;

export function VoicesSection() {
  return (
    <section className={clsx(base.sdl, styles.voices, base.belowFold)}>
      <div className={styles.bg} aria-hidden="true">
        <img
          src="/assets/landing/sd-home-mandir.png"
          alt=""
          width={2000}
          height={1131}
          loading="lazy"
          decoding="async"
          sizes="100vw"
        />
      </div>

      <div className={clsx(base["sdl-w"], styles.wrap)}>
        <div className={base["sdl-head"]}>
          <div className={base["sdl-head__t"]}>
            <p className={base["sdl-eb"]}>In their words</p>
            <h2 className={base["sdl-h"]}>“Home feels like a temple.”</h2>
            <span className={base["sdl-note"]}>MohanaVamsi, verified buyer</span>
          </div>
          <div className={styles.stats}>
            <div>
              <span className={clsx(base["sdl-d"], styles.statNum)}>5 lakh+</span>
              <span>happy customers</span>
            </div>
            <div>
              <span className={clsx(base["sdl-d"], styles.statNum)}>55,000+</span>
              <span>ordered again</span>
            </div>
          </div>
        </div>

        <div className={styles.quotes}>
          {TESTIMONIALS.map((item) => (
            <figure key={item.author} className={styles.quote}>
              <div className={styles.stars} role="img" aria-label="5 out of 5 stars">
                {FIVE_STARS.map((starIdx) => (
                  <StarIcon key={starIdx} className={base["sdl-star"]} />
                ))}
              </div>
              <blockquote>{item.quote}</blockquote>
              <figcaption>
                <span className={styles.initial} aria-hidden="true">
                  {item.initial}
                </span>
                <span>
                  <b>{item.author}</b>
                  <span>{item.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
