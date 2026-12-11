import clsx from "clsx";
import { Fragment } from "react";
import { useInView } from "react-intersection-observer";
import styles from "./CatalogMarquee.module.css";

export interface CatalogMarqueeProps {
  items: readonly string[];
}

function MarqueeSequence({ items }: { items: readonly string[] }) {
  return (
    <>
      {items.map((text) => (
        <Fragment key={text}>
          <span>{text}</span>
          <i aria-hidden="true" />
        </Fragment>
      ))}
    </>
  );
}

export function CatalogMarquee({ items }: CatalogMarqueeProps) {
  const { ref, inView } = useInView({
    threshold: 0,
    initialInView: true,
    fallbackInView: true,
  });

  if (items.length === 0) return null;

  return (
    <div ref={ref} className={styles.marquee} role="note">
      <div className={clsx(styles.track, !inView && styles.paused)}>
        <div>
          <MarqueeSequence items={items} />
        </div>
        <div aria-hidden="true">
          <MarqueeSequence items={items} />
        </div>
      </div>
    </div>
  );
}
