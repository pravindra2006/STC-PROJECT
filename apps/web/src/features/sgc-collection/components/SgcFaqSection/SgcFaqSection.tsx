import type { SgcFaqItem } from "../../types";
import styles from "./SgcFaqSection.module.css";

interface SgcFaqSectionProps {
  heading: string;
  items: readonly SgcFaqItem[];
}

export function SgcFaqSection({ heading, items }: SgcFaqSectionProps) {
  return (
    <section className={styles.section}>
      <h2>{heading}</h2>
      {items.map((item) => (
        <details key={item.question} open={item.defaultOpen}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </section>
  );
}
