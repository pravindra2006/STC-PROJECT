import clsx from "clsx";
import { Fragment, useEffect, useRef, useState } from "react";
import styles from "./IncenseMarquee.module.css";

interface IncenseMarqueeProps {
  items: readonly string[];
}

function MarqueeSequence({ items }: { items: readonly string[] }) {
  return (
    <>
      {items.map((item) => (
        <Fragment key={item}>
          <span>{item}</span>
          <i aria-hidden="true" />
        </Fragment>
      ))}
    </>
  );
}

export function IncenseMarquee({ items }: IncenseMarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (items.length === 0) return null;

  return (
    <div ref={rootRef} className={styles.marquee} role="note">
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
