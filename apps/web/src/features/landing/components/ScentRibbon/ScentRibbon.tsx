import clsx from "clsx";
import { Fragment, useEffect, useRef, useState } from "react";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./ScentRibbon.module.css";

function ScentList({ scents }: { scents: readonly string[] }) {
  return (
    <>
      {scents.map((scent) => (
        <Fragment key={scent}>
          <span>{scent}</span>
          <i aria-hidden="true">◆</i>
        </Fragment>
      ))}
    </>
  );
}

export function ScentRibbon({ scents = [] }: { scents?: readonly string[] }) {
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

  if (scents.length === 0) return null;

  return (
    <div ref={rootRef} className={clsx(base.sdl, styles.ribbon)}>
      <p className={clsx(styles.track, !inView && styles.paused)}>
        <ScentList scents={scents} />
        <span className={styles.dup} aria-hidden="true">
          <ScentList scents={scents} />
        </span>
      </p>
    </div>
  );
}
