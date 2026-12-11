import { useEffect, useRef, useState } from "react";
import styles from "./PdpGallery.module.css";

export type PdpGallerySlide = {
  src: string;
  alt: string;
};

type PdpGalleryProps = {
  images: PdpGallerySlide[];
  activeSlideIndex?: number;
};

export function PdpGallery({ images, activeSlideIndex }: PdpGalleryProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [prevPropIndex, setPrevPropIndex] = useState(activeSlideIndex);
  const [activeIndex, setActiveIndex] = useState(
    typeof activeSlideIndex === "number" &&
      activeSlideIndex >= 0 &&
      activeSlideIndex < images.length
      ? activeSlideIndex
      : 0,
  );

  if (activeSlideIndex !== prevPropIndex) {
    setPrevPropIndex(activeSlideIndex);
    if (
      typeof activeSlideIndex === "number" &&
      activeSlideIndex >= 0 &&
      activeSlideIndex < images.length
    ) {
      setActiveIndex(activeSlideIndex);
    }
  }

  const handleScroll = () => {
    const el = sliderRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx >= 0 && idx < images.length) {
      setActiveIndex(idx);
    }
  };

  const goTo = (idx: number) => {
    const el = sliderRef.current;
    if (!el) return;
    el.scrollTo({ left: el.clientWidth * idx, behavior: "smooth" });
    setActiveIndex(idx);
  };

  useEffect(() => {
    if (
      typeof activeSlideIndex === "number" &&
      activeSlideIndex >= 0 &&
      activeSlideIndex < images.length
    ) {
      const el = sliderRef.current;
      if (el && el.clientWidth > 0) {
        el.scrollTo({
          left: el.clientWidth * activeSlideIndex,
          behavior: "smooth",
        });
      }
    }
  }, [activeSlideIndex, images.length]);

  if (images.length === 0) return null;

  return (
    <div className={styles.gal}>
      <div
        className={styles.slider}
        ref={sliderRef}
        onScroll={handleScroll}
        role="region"
        aria-roledescription="carousel"
        aria-label="Product photographs"
      >
        {images.map((img, i) => (
          <figure key={`${img.src}-${i}`}>
            <img
              src={img.src}
              alt={img.alt}
              loading={i === 0 ? "eager" : "lazy"}
              decoding={i === 0 ? "sync" : "async"}
            />
          </figure>
        ))}
      </div>

      {images.length > 1 && (
        <>
          <div className={styles.dots} aria-hidden="true">
            {images.map((img, i) => (
              <i
                key={`dot-${img.src}-${i}`}
                className={i === activeIndex ? styles.dotActive : undefined}
              />
            ))}
          </div>

          <div className={styles.thumbs}>
            {images.slice(0, 5).map((img, i) => (
              <button
                key={`thumb-${img.src}-${i}`}
                type="button"
                aria-label={`View photo ${i + 1}`}
                aria-current={i === activeIndex ? "true" : undefined}
                onClick={() => goTo(i)}
              >
                <img src={img.src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
