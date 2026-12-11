import styles from "./CatalogFaqSection.module.css";

export interface CatalogFaqItem {
  question: string;
  answer: string;
  defaultOpen?: boolean;
}

export interface CatalogFaqSectionProps {
  heading: string;
  items: readonly CatalogFaqItem[];
}

export function CatalogFaqSection({ heading, items }: CatalogFaqSectionProps) {
  if (items.length === 0) return null;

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
