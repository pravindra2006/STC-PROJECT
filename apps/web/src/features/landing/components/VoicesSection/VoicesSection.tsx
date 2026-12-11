import clsx from "clsx";
import { StarIcon } from "@/features/storefront";
import { TESTIMONIALS } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./VoicesSection.module.css";

export interface TestimonialCardProps {
  quote: string;
  author: string;
  role: string;
  initial: string;
  rating?: number;
}

export function TestimonialQuoteCard({
  quote,
  author,
  role,
  initial,
  rating = 5,
}: TestimonialCardProps) {
  const starCount = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <figure className={styles.quote}>
      <div className={styles.stars} role="img" aria-label={`${starCount} out of 5 stars`}>
        {Array.from({ length: starCount }).map((_, starIdx) => (
          <StarIcon key={starIdx} className={base["sdl-star"]} />
        ))}
      </div>
      <blockquote>{quote}</blockquote>
      <figcaption>
        <span className={styles.initial} aria-hidden="true">
          {initial}
        </span>
        <span>
          <b>{author}</b>
          <span>{role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function VoicesSection({
  testimonials,
}: {
  testimonials?: readonly TestimonialCardProps[];
} = {}) {
  const effectiveTestimonials =
    testimonials && testimonials.length > 0 ? testimonials : TESTIMONIALS;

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
          {effectiveTestimonials.map((item) => (
            <TestimonialQuoteCard
              key={`${item.author}-${item.quote.slice(0, 12)}`}
              quote={item.quote}
              author={item.author}
              role={item.role}
              initial={item.initial}
              rating={"rating" in item ? item.rating : 5}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
