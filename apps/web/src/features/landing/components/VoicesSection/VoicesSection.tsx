import clsx from "clsx";
import { StarIcon } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./VoicesSection.module.css";

export interface TestimonialCardProps {
  id?: string;
  quote: string;
  author: string;
  role: string;
  initial?: string | null;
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
          {initial ?? (author.trim().slice(0, 1).toUpperCase() || "S")}
        </span>
        <div>
          <b>{author}</b>
          <span>{role}</span>
        </div>
      </figcaption>
    </figure>
  );
}

export function VoicesSection({
  testimonials = [],
  eyebrow = "In their words",
  featuredQuote = "“Home feels like a temple.”",
  featuredQuoteAuthor = "MohanaVamsi, verified buyer",
  backgroundImageUrl = "/assets/landing/sd-home-mandir.png",
}: {
  testimonials?: readonly TestimonialCardProps[];
  eyebrow?: string;
  featuredQuote?: string;
  featuredQuoteAuthor?: string;
  backgroundImageUrl?: string;
} = {}) {
  const bgUrl = resolveDisplayMediaUrl(backgroundImageUrl, "pages", "home");

  return (
    <section className={clsx(base.sdl, styles.voices, base.belowFold)}>
      <div className={styles.bg} aria-hidden="true">
        {bgUrl ? (
          <img
            src={bgUrl}
            alt=""
            width={2000}
            height={1131}
            loading="lazy"
            decoding="async"
            sizes="100vw"
          />
        ) : null}
      </div>
      <div className={styles.scrim} aria-hidden="true" />

      <div className={clsx(base["sdl-w"], styles.wrap)}>
        <div className={base["sdl-head"]}>
          <div className={base["sdl-head__t"]}>
            <p className={base["sdl-eb"]}>{eyebrow}</p>
            <h2 className={base["sdl-h"]}>{featuredQuote}</h2>
            <span className={base["sdl-note"]}>{featuredQuoteAuthor}</span>
          </div>
          <div className={styles.stats}>
            <div>
              <span className={clsx(base["sdl-d"], styles.statNum)}>5 lakh+</span>
              <span className={styles.statLbl}>happy customers</span>
            </div>
            <div>
              <span className={clsx(base["sdl-d"], styles.statNum)}>55,000+</span>
              <span className={styles.statLbl}>bought more than once</span>
            </div>
          </div>
        </div>

        <div className={styles.quotes}>
          {testimonials.map((item, idx) => (
            <TestimonialQuoteCard
              key={item.id ?? `${item.author}-${idx}`}
              {...item}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
