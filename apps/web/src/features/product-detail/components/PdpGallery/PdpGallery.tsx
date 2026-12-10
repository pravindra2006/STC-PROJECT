import { useRef, useState } from "react";
import type { PdpGalleryImage } from "../../types";
import styles from "./PdpGallery.module.css";

interface PdpGalleryProps {
  images: readonly PdpGalleryImage[];
}

export function PdpGallery({ images }: PdpGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = sliderRef.current;
    if (!el || el.clientWidth <= 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIdx !== activeIndex && nextIdx >= 0 && nextIdx < images.length) {
      setActiveIndex(nextIdx);
    }
  };

  const scrollToPhoto = (index: number) => {
    setActiveIndex(index);
    const el = sliderRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className={styles.gal}>
      <div
        ref={sliderRef}
        className={styles.slider}
        tabIndex={0}
        aria-label="Product photos"
        onScroll={handleScroll}
      >
        {images.map((item, idx) => (
          <figure key={item.src}>
            <img
              src={item.src}
              alt={item.alt}
              width={960}
              height={1200}
              loading={idx === 0 ? "eager" : "lazy"}
              fetchPriority={idx === 0 ? "high" : undefined}
              decoding="async"
            />
          </figure>
        ))}
      </div>

      {images.length > 1 ? (
        <>
          <div className={styles.dots} aria-hidden="true">
            {images.map((item, idx) => (
              <i
                key={item.src}
                className={idx === activeIndex ? styles.dotActive : undefined}
              />
            ))}
          </div>

          <div className={styles.thumbs}>
            {images.map((item, idx) => (
              <button
                key={item.thumb}
                type="button"
                aria-current={idx === activeIndex ? "true" : "false"}
                aria-label={`Photo ${idx + 1}`}
                onClick={() => scrollToPhoto(idx)}
              >
                <img
                  src={item.thumb}
                  alt=""
                  width={160}
                  height={200}
                  loading="lazy"
                  decoding="async"
                />
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
