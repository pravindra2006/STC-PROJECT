import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./HouseOfferSection.module.css";

export interface HouseOfferSectionProps {
  pill?: string | null;
  headingLines?: readonly string[];
  description?: string | null;
  stats?: readonly { value: string; label: string }[];
  imageUrl?: string | null;
  imageAlt?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  note?: string | null;
  previewMode?: boolean;
}

export function HouseOfferSection({
  pill,
  headingLines = [],
  description,
  stats = [],
  imageUrl,
  imageAlt = "",
  ctaLabel,
  ctaHref = "/pages/999-combo-free-chandan-attar-spray",
  note,
  previewMode = false,
}: HouseOfferSectionProps = {}) {
  const resolvedImg = imageUrl
    ? resolveDisplayMediaUrl(imageUrl, "pages", "home")
    : "";

  return (
    <section
      className={clsx(base.sdl, base["sdl--deep"], base["sdl--line"], base.belowFold)}
    >
      <div className={base["sdl-w"]}>
        <div className={base["sdl-split"]}>
          <div className={clsx(base["sdl-split__m"], styles.offerMedia)}>
            {resolvedImg ? (
              <img
                src={resolvedImg}
                alt={imageAlt ?? ""}
                width={1200}
                height={1200}
                loading="lazy"
                decoding="async"
                sizes="(min-width: 990px) 600px, 100vw"
              />
            ) : null}
          </div>

          <div className={base["sdl-split__t"]}>
            {pill ? <span className={base["sdl-pill"]}>{pill}</span> : null}
            {headingLines.length > 0 && (
              <h2 className={base["sdl-h"]}>
                {headingLines.map((line, i) => (
                  <span key={`${line}-${i}`}>{line}</span>
                ))}
              </h2>
            )}
            {description ? <p className={base["sdl-p"]}>{description}</p> : null}

            {stats.length > 0 && (
              <div className={styles.stats}>
                {stats.map((stat, i) => (
                  <div key={`${stat.label}-${i}`}>
                    <b className={base["sdl-d"]}>{stat.value}</b>
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            )}

            <div className={base["sdl-row"]}>
              {ctaLabel && (
                <StoreLink
                  className={clsx(base["sdl-btn"], base["sdl-btn--p"])}
                  href={ctaHref || "/pages/999-combo-free-chandan-attar-spray"}
                  onClick={previewMode ? (e) => e.preventDefault() : undefined}
                >
                  {ctaLabel}
                </StoreLink>
              )}
              {note ? <span className={base["sdl-note"]}>{note}</span> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
