import clsx from "clsx";
import { Fragment, useEffect, useRef, useState } from "react";
import styles from "./SgcMarquee.module.css";

interface SgcMarqueeProps {
  items: readonly string[];
}

export function SgcMarquee({ items }: SgcMarqueeProps) {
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

  const renderGroup = (hidden?: boolean) => (
    <div aria-hidden={hidden || undefined}>
      {items.map((text) => (
        <Fragment key={text}>
          <span>{text}</span>
          <i />
        </Fragment>
      ))}
    </div>
  );

  return (
    <div ref={rootRef} className={styles.marquee} role="note">
      <div className={clsx(styles.track, !inView && styles.paused)}>
        {renderGroup()}
        {renderGroup(true)}
      </div>
    </div>
  );
}
