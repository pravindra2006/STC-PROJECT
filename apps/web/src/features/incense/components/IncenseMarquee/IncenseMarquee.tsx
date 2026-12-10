import clsx from "clsx";
import { Fragment, useEffect, useRef, useState } from "react";
import { INCENSE_MARQUEE_ITEMS } from "../../data/incense";
import styles from "./IncenseMarquee.module.css";

function MarqueeSequence() {
  return (
    <>
      {INCENSE_MARQUEE_ITEMS.map((item) => (
        <Fragment key={item}>
          <span>{item}</span>
          <i aria-hidden="true" />
        </Fragment>
      ))}
    </>
  );
}

export function IncenseMarquee() {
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

  return (
    <div ref={rootRef} className={styles.marquee} role="note">
      <div className={clsx(styles.track, !inView && styles.paused)}>
        <div>
          <MarqueeSequence />
        </div>
        <div aria-hidden="true">
          <MarqueeSequence />
        </div>
      </div>
    </div>
  );
}
