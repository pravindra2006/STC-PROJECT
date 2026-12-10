import clsx from "clsx";
import { useEffect, useRef } from "react";
import { COLLECTION_ITEMS } from "../../data/collections";
import { CollectionCard } from "../CollectionCard";
import { CollectionsPagination } from "../CollectionsPagination";
import styles from "./CollectionsGrid.module.css";

export function CollectionsGrid() {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;

    const items = Array.from(listEl.children) as HTMLElement[];
    const belowFoldItems = items.slice(8);
    if (belowFoldItems.length === 0) return;

    const offscreenClass = styles.offscreen;
    const revealedClass = styles.revealed;
    if (!offscreenClass || !revealedClass) return;

    const io = new IntersectionObserver(
      (entries, observer) => {
        let order = 0;
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            const target = entry.target as HTMLElement;
            target.style.setProperty("--reveal-order", String(order));
            target.classList.remove(offscreenClass);
            target.classList.add(revealedClass);
            order += 1;
            observer.unobserve(target);
          }
        }
      },
      { rootMargin: "0px 0px -40px 0px" },
    );

    for (const el of belowFoldItems) {
      el.classList.add(offscreenClass);
      io.observe(el);
    }

    return () => io.disconnect();
  }, []);

  return (
    <section className={styles.section} aria-labelledby="collections-heading">
      <div className={styles.pageWidth}>
        <h1 id="collections-heading" className={styles.title}>
          Collections
        </h1>

        <ul ref={listRef} className={styles.list} role="list">
          {COLLECTION_ITEMS.map((item, index) => (
            <li key={item.id} className={clsx(styles.item)}>
              <CollectionCard item={item} eager={index < 4} />
            </li>
          ))}
        </ul>

        <CollectionsPagination />
      </div>
    </section>
  );
}
