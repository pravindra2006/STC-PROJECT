import clsx from "clsx";
import { Fragment } from "react";
import { useInView } from "react-intersection-observer";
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
  const { ref, inView } = useInView({
    threshold: 0,
    initialInView: true,
    fallbackInView: true,
  });

  if (scents.length === 0) return null;

  return (
    <div ref={ref} className={clsx(base.sdl, styles.ribbon)}>
      <p className={clsx(styles.track, !inView && styles.paused)}>
        <ScentList scents={scents} />
        <span className={styles.dup} aria-hidden="true">
          <ScentList scents={scents} />
        </span>
      </p>
    </div>
  );
}
