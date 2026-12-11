import type { IncenseFaqItem } from "../../types";
import styles from "./IncenseFaqSection.module.css";

interface IncenseFaqSectionProps {
  heading?: string;
  faqs: readonly IncenseFaqItem[];
}

export function IncenseFaqSection({
  heading = "Good to know first",
  faqs,
}: IncenseFaqSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="incense-faq-heading">
      <h2 id="incense-faq-heading">{heading}</h2>
      {faqs.map((faq) => (
        <details key={faq.question} open={faq.defaultOpen}>
          <summary>{faq.question}</summary>
          <p>{faq.answer}</p>
        </details>
      ))}
    </section>
  );
}
