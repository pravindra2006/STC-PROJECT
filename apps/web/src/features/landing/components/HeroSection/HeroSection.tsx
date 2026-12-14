import type { StorefrontHeroSlide } from "@repo/shared";
import clsx from "clsx";
import { StarIcon, StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./HeroSection.module.css";

export interface HeroSlideViewProps {
  slides?: StorefrontHeroSlide[];
  happyCustomersLabel?: string | null;
}

export function HeroSection({ slides = [], happyCustomersLabel }: HeroSlideViewProps) {
  const slide = slides[0];
  if (!slide) return null;

  const desktopSrc = resolveDisplayMediaUrl(slide.imageUrl);
  const mobileSrc = desktopSrc.includes("sd-home-hero-desktop.png")
    ? "/assets/landing/sd-home-hero-mobile.png"
    : desktopSrc;

  return (
    <section className={clsx(base.sdl, base["sdl--deep"], styles.hero)}>
      <div className={styles.img}>
        <img
          src={desktopSrc}
          alt={slide.title}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
        />
      </div>

      <div className={styles.scrim} aria-hidden="true" />

      <div className={styles.in}>
        <div className={styles.text}>
          {slide.eyebrow ? <p className={base["sdl-eb"]}>{slide.eyebrow}</p> : null}

          <h1>
            <span>{slide.title}</span>
            {slide.hindiSubtitle ? (
              <span className={styles.highlightText}>{slide.hindiSubtitle}</span>
            ) : null}
          </h1>

          {slide.subtitle ? (
            <p className={clsx(base["sdl-p"], styles.lead)}>{slide.subtitle}</p>
          ) : null}
        </div>

        <div className={styles.mobileMedia}>
          <img
            src={mobileSrc}
            alt={slide.title}
            loading="eager"
            decoding="sync"
            fetchPriority="high"
          />
        </div>

        <div className={clsx(styles.cta, base["sdl-row"])}>
          <StoreLink
            href={slide.ctaHref}
            className={clsx(base["sdl-btn"], base["sdl-btn--p"])}
          >
            {slide.ctaLabel}
          </StoreLink>
          {slide.secondaryCtaLabel && slide.secondaryCtaHref ? (
            <StoreLink
              href={slide.secondaryCtaHref}
              className={clsx(base["sdl-btn"], base["sdl-btn--o"])}
            >
              {slide.secondaryCtaLabel}
            </StoreLink>
          ) : null}
        </div>

        <div className={styles.trust}>
          <span>
            <StarIcon className={clsx(base["sdl-star"], styles.trustStar)} />
            <strong>{happyCustomersLabel ?? "5 lakh+"}</strong> homes trust STC bamboo-less incense
            {slide.badgeText ? ` · ${slide.badgeText}` : ""}
          </span>
        </div>
      </div>
    </section>
  );
}
