import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { ANY_THREE_OFFER_URL } from "@/features/storefront/data/navigation";
import { OFFER_STATS } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./HouseOfferSection.module.css";

export interface HouseOfferSectionProps {
  pill?: string;
  headingLines?: readonly string[];
  description?: string;
  stats?: readonly { value: string; label: string }[];
  imageUrl?: string;
  imageAlt?: string;
  ctaLabel?: string;
  ctaHref?: string;
  note?: string;
  previewMode?: boolean;
}

export function HouseOfferSection({
  pill = "The house favourite",
  headingLines = ["Pick any three scents.", "The attar is on us."],
  description = "Choose three refill packs from twelve scents. A Chandan attar spray and two ceramic stands come free in the box.",
  stats = OFFER_STATS,
  imageUrl = "/assets/landing/sd-home-offer.png",
  imageAlt = "Chandan, Mogra and Gulaab refill packs with a Chandan attar spray",
  ctaLabel = "Build my set",
  ctaHref = ANY_THREE_OFFER_URL,
  note = "Free attar spray + 2 stands included",
  previewMode = false,
}: HouseOfferSectionProps = {}) {
  return (
    <section
      className={clsx(base.sdl, base["sdl--deep"], base["sdl--line"], base.belowFold)}
    >
      <div className={base["sdl-w"]}>
        <div className={base["sdl-split"]}>
          <div className={base["sdl-split__m"]}>
            <img
              src={imageUrl}
              alt={imageAlt}
              width={1400}
              height={1750}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 990px) 600px, 100vw"
              className={styles.offerImg}
            />
          </div>

          <div className={base["sdl-split__t"]}>
            <span className={base["sdl-pill"]}>{pill}</span>
            <h2 className={base["sdl-h"]}>
              {headingLines.map((line, i) => (
                <span key={`${line}-${i}`}>{line}</span>
              ))}
            </h2>
            <p className={base["sdl-p"]}>{description}</p>
            <div className={styles.stats}>
              {stats.map((stat) => (
                <div key={stat.label} className={styles.stat}>
                  <b>{stat.value}</b>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
            <div className={base["sdl-row"]}>
              <StoreLink
                className={clsx(base["sdl-btn"], base["sdl-btn--p"])}
                href={ctaHref}
                onClick={previewMode ? (e) => e.preventDefault() : undefined}
              >
                {ctaLabel}
              </StoreLink>
              {note ? <span className={base["sdl-note"]}>{note}</span> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
