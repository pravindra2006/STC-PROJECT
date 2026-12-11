import { useRef } from "react";
import styles from "./CatalogGallerySection.module.css";

export interface CatalogGalleryItem {
  image: string;
  alt: string;
  stars?: string;
  quote?: string;
  author: string;
}

export interface CatalogGallerySectionProps {
  heading: string;
  items: readonly CatalogGalleryItem[];
}

export function CatalogGallerySection({ heading, items }: CatalogGallerySectionProps) {
  const stripRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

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
              <i aria-hidden="true">{item.stars ?? "★★★★★"}</i>
              {item.quote ? item.quote : null}
              <b>{item.author}</b>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
