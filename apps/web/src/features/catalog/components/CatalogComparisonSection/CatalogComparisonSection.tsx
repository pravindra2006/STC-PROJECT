import { Fragment } from "react";
import styles from "./CatalogComparisonSection.module.css";

export interface CatalogComparisonColumn {
  price: string;
  lines: readonly string[];
}

export interface CatalogComparisonConfig {
  heading: string;
  left: CatalogComparisonColumn;
  right: CatalogComparisonColumn;
}

export interface CatalogComparisonSectionProps {
  comparison: CatalogComparisonConfig;
}

function renderColumn(col: CatalogComparisonColumn) {
  return (
    <span>
      <b>{col.price}</b>
      {col.lines.map((line, idx) => (
        <Fragment key={`${idx}-${line}`}>
          {idx > 0 ? <br /> : null}
          {line}
        </Fragment>
      ))}
    </span>
  );
}

export function CatalogComparisonSection({
  comparison,
}: CatalogComparisonSectionProps) {
  if (!comparison.left.price && !comparison.right.price) return null;

  return (
    <section className={styles.section}>
      <h2>{comparison.heading}</h2>
      <div className={styles.box}>
        {renderColumn(comparison.left)}
        {renderColumn(comparison.right)}
      </div>
    </section>
  );
}
