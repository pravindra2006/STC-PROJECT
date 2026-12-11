import { useRef } from "react";
import type { ReorderPhotoItem } from "../../types";
import styles from "./ReorderGallerySection.module.css";

interface ReorderGallerySectionProps {
  heading?: string;
  photos: readonly ReorderPhotoItem[];
}

export function ReorderGallerySection({
  heading = "55,000+ ordered again",
  photos,
}: ReorderGallerySectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  if (photos.length === 0) return null;

  const scrollByStep = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <section className={styles.section} aria-labelledby="reorder-heading">
      <div className={styles.arrows}>
        <button type="button" aria-label="Back" onClick={() => scrollByStep(-1)}>
          ‹
        </button>
        <button type="button" aria-label="Next" onClick={() => scrollByStep(1)}>
          ›
        </button>
      </div>

      <h2 id="reorder-heading">{heading}</h2>

      <div ref={trackRef} className={styles.strip}>
        {photos.map((item) => (
          <figure key={`${item.image}-${item.author}`} className={styles.card}>
            <img
              src={item.image}
              alt={item.alt}
              width={168}
              height={190}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              <i aria-hidden="true">★★★★★</i>
              {item.quote ?? null}
              <b>{item.author}</b>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
