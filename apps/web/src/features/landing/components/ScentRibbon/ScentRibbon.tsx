import clsx from "clsx";
import { Fragment, useEffect, useRef, useState } from "react";
import { RIBBON_SCENTS } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./ScentRibbon.module.css";

function ScentList() {
  return (
    <>
      {RIBBON_SCENTS.map((scent) => (
        <Fragment key={scent}>
          <span>{scent}</span>
          <i aria-hidden="true">◆</i>
        </Fragment>
      ))}
    </>
  );
}

export function ScentRibbon() {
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
    <div ref={rootRef} className={clsx(base.sdl, styles.ribbon)}>
      <p className={clsx(styles.track, !inView && styles.paused)}>
        <ScentList />
        <span className={styles.dup} aria-hidden="true">
          <ScentList />
        </span>
      </p>
    </div>
  );
}
