import type { IncenseComparisonConfig } from "../../types";
import styles from "./DailyPoojaComparison.module.css";

interface DailyPoojaComparisonProps {
  comparison: IncenseComparisonConfig;
}

export function DailyPoojaComparison({ comparison }: DailyPoojaComparisonProps) {
  return (
    <section className={styles.section} aria-labelledby="daily-pooja-heading">
      <h2 id="daily-pooja-heading">{comparison.heading}</h2>
      <div className={styles.box}>
        <span>
          <b>{comparison.leftPrice}</b>
          {comparison.leftLines[0] ?? ""}
          {comparison.leftLines[1] ? (
            <>
              <br />
              {comparison.leftLines[1]}
            </>
          ) : null}
        </span>
        <span>
          <b>{comparison.rightPrice}</b>
          {comparison.rightLines[0] ?? ""}
          {comparison.rightLines[1] ? (
            <>
              <br />
              {comparison.rightLines[1]}
            </>
          ) : null}
        </span>
      </div>
    </section>
  );
}
