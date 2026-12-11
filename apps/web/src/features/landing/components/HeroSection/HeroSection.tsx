import clsx from "clsx";
import { StarIcon, StoreLink } from "@/features/storefront";
import { ANY_THREE_OFFER_URL } from "@/features/storefront/data/navigation";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./HeroSection.module.css";

export interface HeroSlideViewProps {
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
  ratingText?: string | null;
  customerCountText?: string | null;
  previewMode?: boolean;
}

const DEFAULT_HERO_SLIDE: HeroSlideViewProps = {
  eyebrow: "Bambooless · Charcoal-free · Handmade havan",
  titleLines: ["Offer only", "what is pure."],
  lead: "Incense, dhoop and havan cups made the way they were made for centuries, for the pooja room in a modern home.",
  desktopImage: "/assets/landing/sd-home-hero-desktop.png",
  desktopAlt:
    "Sadhna Chandan refill pack on a carved stone plinth beside a burning bambooless stick and a brass diya",
  mobileImage: "/assets/landing/sd-home-hero-mobile.png",
  mobileAlt:
    "Sadhna Chandan refill pack on a carved stone plinth with incense smoke rising",
  buttons: [
    { label: "Shop incense", href: "/collections/incense-sticks", variant: "PRIMARY" },
    { label: "Any 3 for ₹1,099", href: ANY_THREE_OFFER_URL, variant: "OUTLINE" },
  ],
  ratingText: "Chandan, 1629 reviews",
  customerCountText: "happy customers",
};

export function HeroSection({ slide }: { slide?: HeroSlideViewProps }) {
  const s = slide ?? DEFAULT_HERO_SLIDE;
  const previewMode = Boolean(s.previewMode);
  const effectiveButtons = s.buttons && s.buttons.length > 0 ? s.buttons : [];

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
          {s.desktopImage ? (
            <img
              src={s.desktopImage}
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

        {!previewMode && s.mobileImage ? (
          <div className={styles.mobileMedia}>
            <picture>
              <source
                media="(min-width: 750px)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
              />
              <img
                src={s.mobileImage}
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

        {!previewMode ? (
          <div className={styles.trust}>
            <span>
              <StarIcon className={clsx(base["sdl-star"], styles.trustStar)} />
              <strong>4.7</strong> {s.ratingText ?? "Chandan, 1629 reviews"}
            </span>
            <span>
              <strong>5 lakh+</strong> {s.customerCountText ?? "happy customers"}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
