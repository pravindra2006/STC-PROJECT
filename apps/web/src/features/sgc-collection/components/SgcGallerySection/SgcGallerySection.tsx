import { useRef } from "react";
import type { SgcGalleryItem } from "../../types";
import styles from "./SgcGallerySection.module.css";

interface SgcGallerySectionProps {
  heading: string;
  items: readonly SgcGalleryItem[];
}

export function SgcGallerySection({ heading, items }: SgcGallerySectionProps) {
  const stripRef = useRef<HTMLDivElement>(null);

  const scrollStrip = (dir: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <section className={styles.section}>
      <div className={styles.arrows}>
        <button type="button" aria-label="Back" onClick={() => scrollStrip(-1)}>
          ‹
        </button>
        <button type="button" aria-label="Next" onClick={() => scrollStrip(1)}>
          ›
        </button>
      </div>

      <h2>{heading}</h2>

      <div ref={stripRef} className={styles.strip}>
        {items.map((item) => (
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
              <i>{item.stars}</i>
              “{item.quote}”
              <b>{item.author}</b>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
