import clsx from "clsx";
import { StarIcon, StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./HeroSection.module.css";

export interface HeroSlideViewProps {
  id?: string;
  eyebrow?: string | null;
  pillText?: string | null;
  titleLines: readonly string[];
  titleHighlight?: string | null;
  lead?: string | null;
  desktopImage: string;
  desktopAlt?: string | null;
  mobileImage?: string | null;
  mobileAlt?: string | null;
  buttons?: readonly {
    label: string;
    href: string;
    variant?: "PRIMARY" | "SECONDARY" | "OUTLINE" | "GHOST" | "LINK";
  }[];
  ratingValue?: string | null;
  ratingText?: string | null;
  customerCountValue?: string | null;
  customerCountText?: string | null;
  previewMode?: boolean;
}

export function HeroSection({ slide }: { slide?: HeroSlideViewProps }) {
  if (!slide) return null;

  const s = slide;
  const previewMode = Boolean(s.previewMode);
  const effectiveButtons = s.buttons && s.buttons.length > 0 ? s.buttons : [];
  const desktopImgUrl = resolveDisplayMediaUrl(
    s.desktopImage,
    "carousel",
    s.id ?? "hero",
  );
  const mobileImgUrl = s.mobileImage
    ? resolveDisplayMediaUrl(s.mobileImage, "carousel", s.id ?? "hero")
    : undefined;

  return (
    <section
      className={clsx(
        base.sdl,
        base["sdl--deep"],
        styles.hero,
        previewMode && styles.previewHero,
      )}
      aria-labelledby={previewMode ? undefined : "sdl-hero-heading"}
    >
      <div className={styles.img}>
        <picture>
          {!previewMode ? (
            <source
              media="(max-width: 749px)"
              srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
            />
          ) : null}
          {desktopImgUrl ? (
            <img
              src={desktopImgUrl}
              alt={s.desktopAlt ?? "Hero slide banner"}
              width={2400}
              height={1357}
              loading={previewMode ? "lazy" : "eager"}
              fetchPriority={previewMode ? "auto" : "high"}
              sizes="100vw"
            />
          ) : null}
        </picture>
      </div>

      <div className={styles.scrim} aria-hidden="true" />

      <div className={clsx(styles.in, previewMode && styles.previewIn)}>
        <div className={styles.text}>
          {s.pillText ? <span className={base["sdl-pill"]}>{s.pillText}</span> : null}
          {s.eyebrow ? <p className={base["sdl-eb"]}>{s.eyebrow}</p> : null}
          {previewMode ? (
            <h2 className={styles.previewHeading}>
              {s.titleLines.map((line, i) => (
                <span key={`${line}-${i}`}>{line}</span>
              ))}
              {s.titleHighlight ? (
                <span className={styles.highlightText}>{s.titleHighlight}</span>
              ) : null}
            </h2>
          ) : (
            <h1 id="sdl-hero-heading">
              {s.titleLines.map((line, i) => (
                <span key={`${line}-${i}`}>{line}</span>
              ))}
              {s.titleHighlight ? (
                <span className={styles.highlightText}>{s.titleHighlight}</span>
              ) : null}
            </h1>
          )}
          {s.lead ? <p className={clsx(base["sdl-p"], styles.lead)}>{s.lead}</p> : null}
        </div>

        {!previewMode && mobileImgUrl ? (
          <div className={styles.mobileMedia}>
            <picture>
              <source
                media="(min-width: 750px)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
              />
              <img
                src={mobileImgUrl}
                alt={s.mobileAlt ?? s.desktopAlt ?? "Mobile hero banner"}
                width={1080}
                height={1350}
                loading="eager"
                fetchPriority="high"
                sizes="100vw"
              />
            </picture>
          </div>
        ) : null}

        {effectiveButtons.length > 0 ? (
          <div className={clsx(styles.cta, base["sdl-row"])}>
            {effectiveButtons.map((btn, idx) => {
              const isOutline =
                btn.variant === "OUTLINE" ||
                btn.variant === "GHOST" ||
                btn.variant === "SECONDARY";
              return (
                <StoreLink
                  key={`${btn.label}-${idx}`}
                  className={clsx(
                    base["sdl-btn"],
                    isOutline ? base["sdl-btn--o"] : base["sdl-btn--p"],
                  )}
                  href={btn.href || "/"}
                  onClick={previewMode ? (e) => e.preventDefault() : undefined}
                >
                  {btn.label}
                </StoreLink>
              );
            })}
          </div>
        ) : null}

        {!previewMode && (s.ratingText || s.customerCountText) ? (
          <div className={styles.trust}>
            {s.ratingText ? (
              <span>
                <StarIcon className={clsx(base["sdl-star"], styles.trustStar)} />
                <strong>{s.ratingValue ?? "4.7"}</strong> {s.ratingText}
              </span>
            ) : null}
            {s.customerCountText ? (
              <span>
                <strong>{s.customerCountValue ?? "5 lakh+"}</strong> {s.customerCountText}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
