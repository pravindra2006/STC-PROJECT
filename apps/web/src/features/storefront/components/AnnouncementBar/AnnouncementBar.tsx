import clsx from "clsx";
import { useEffect, useState } from "react";
import skStyles from "@/components/ui/StateFeedback/StoreSkeletons.module.css";
import { useStorefrontShell } from "../../api";
import { CaretIcon } from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./AnnouncementBar.module.css";

export interface AnnouncementSlideItem {
  id?: string;
  badgeText?: string | null;
  text: string;
  href?: string | null;
  linkLabel?: string | null;
  linkHref?: string | null;
}

interface AnnouncementBarProps {
  slides?: readonly AnnouncementSlideItem[];
  autoPlay?: boolean;
  previewMode?: boolean;
}

export function AnnouncementBar({
  slides,
  autoPlay = true,
  previewMode = false,
}: AnnouncementBarProps) {
  const { data: shell, isPending } = useStorefrontShell({
    enabled: slides === undefined && !previewMode,
  });
  const dbSlides: AnnouncementSlideItem[] = (shell?.announcements ?? []).map(
    (a) => ({
      id: a.id,
      badgeText: a.badgeText,
      text: a.text,
      href: a.href,
    }),
  );
  const effectiveSlides =
    slides !== undefined ? slides : previewMode ? [] : dbSlides;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = effectiveSlides.length;
  const activeSlide = count > 0 ? effectiveSlides[index % count] ?? effectiveSlides[0] : undefined;

  useEffect(() => {
    if (!autoPlay || paused || count <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setIndex((prev) => (prev + 1) % count);
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [autoPlay, paused, count]);

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % count);
  };

  if (count === 0 && !previewMode) {
    if (slides === undefined && isPending) {
      return (
        <div
          className={styles.bar}
          aria-busy="true"
          aria-label="Loading announcement"
        >
          <div className={styles.inner}>
            <div className={styles.slider}>
              <div className={styles.viewport}>
                <p className={styles.message} style={{ width: "100%" }}>
                  <span
                    className={skStyles.shimmerDark}
                    aria-hidden="true"
                    style={{
                      display: "block",
                      width: "clamp(160px, 44vw, 280px)",
                      height: 14,
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 248, 236, 0.16)",
                    }}
                  />
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return null;
  }

  return (
    <div
      className={clsx(styles.bar, previewMode && styles.previewBar)}
      role="region"
      aria-roledescription="Carousel"
      aria-label="Announcement bar"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className={styles.inner}>
        <div className={clsx(styles.slider, previewMode && styles.previewSlider)}>
          <button
            type="button"
            className={clsx(styles.arrow, styles.arrowPrev)}
            aria-label="Previous announcement"
            onClick={handlePrev}
          >
            <CaretIcon className={styles.arrowIcon} />
          </button>

          <div className={styles.viewport} aria-live="off" aria-atomic="true">
            <p className={styles.message}>
              <span>{activeSlide?.text}</span>
              {activeSlide && (activeSlide.href || activeSlide.linkHref) ? (
                <StoreLink
                  href={(activeSlide.href ?? activeSlide.linkHref) || "/products"}
                  className={styles.ctaLink}
                  onClick={previewMode ? (e) => e.preventDefault() : undefined}
                >
                  {activeSlide.badgeText ?? activeSlide.linkLabel ?? "Shop"}
                </StoreLink>
              ) : null}
            </p>
          </div>

          <button
            type="button"
            className={clsx(styles.arrow, styles.arrowNext)}
            aria-label="Next announcement"
            onClick={handleNext}
          >
            <CaretIcon className={styles.arrowIcon} />
          </button>
        </div>
      </div>
    </div>
  );
}
