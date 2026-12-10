import clsx from "clsx";
import { useEffect, useState } from "react";
import { ANNOUNCEMENT_SLIDES } from "../../data/navigation";
import { CaretIcon } from "../Icons";
import styles from "./AnnouncementBar.module.css";

export function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = ANNOUNCEMENT_SLIDES.length;
  const activeSlide = ANNOUNCEMENT_SLIDES[index] ?? ANNOUNCEMENT_SLIDES[0];

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setIndex((prev) => (prev + 1) % count);
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [paused, count]);

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % count);
  };

  return (
    <div
      className={styles.bar}
      role="region"
      aria-roledescription="Carousel"
      aria-label="Announcement bar"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className={styles.inner}>
        <div className={styles.slider}>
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
