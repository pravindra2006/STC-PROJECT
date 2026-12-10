import { INCENSE_FAQS } from "../../data/incense";
import type { IncenseFaqItem } from "../../types";
import styles from "./IncenseFaqSection.module.css";

interface IncenseFaqSectionProps {
  faqs?: readonly IncenseFaqItem[];
}

export function IncenseFaqSection({ faqs = INCENSE_FAQS }: IncenseFaqSectionProps) {
  return (
    <section className={styles.section} aria-labelledby="incense-faq-heading">
      <h2 id="incense-faq-heading">Good to know first</h2>
      {faqs.map((faq) => (
        <details key={faq.question} open={faq.defaultOpen}>
          <summary>{faq.question}</summary>
          <p>{faq.answer}</p>
        </details>
      ))}
    </section>
  );
}
