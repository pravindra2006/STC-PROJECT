import { Fragment } from "react";
import type { SgcComparisonConfig } from "../../types";
import styles from "./SgcComparisonSection.module.css";

interface SgcComparisonSectionProps {
  comparison: SgcComparisonConfig;
}

export function SgcComparisonSection({ comparison }: SgcComparisonSectionProps) {
  const renderCol = (col: SgcComparisonConfig["left"]) => (
    <span>
      <b>{col.price}</b>
      {col.lines.map((line, i) => (
        <Fragment key={line}>
          {i > 0 ? <br /> : null}
          {line}
        </Fragment>
      ))}
    </span>
  );

  return (
    <section className={styles.section}>
      <h2>{comparison.heading}</h2>
      <div className={styles.box}>
        {renderCol(comparison.left)}
        {renderCol(comparison.right)}
      </div>
    </section>
  );
}
