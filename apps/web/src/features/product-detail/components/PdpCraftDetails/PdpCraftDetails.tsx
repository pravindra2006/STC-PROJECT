import { useEffect, useRef, useState } from "react";
import { StoreLink } from "@/features/storefront";
import type { PdpCrossSellItem, ProductDetailConfig } from "../../types";
import styles from "./PdpCraftDetails.module.css";

interface PdpCraftDetailsProps {
  product: ProductDetailConfig;
  onAddCrossSell: (item: PdpCrossSellItem) => void;
}

function StepIcon({ icon }: { icon: "plate" | "flame" | "sit" }) {
  if (icon === "plate") {
    return (
      <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
        <path d="M4 20h24c0 5-5 8-12 8S4 25 4 20z" />
        <path d="M16 20V4" />
      </svg>
    );
  }
  if (icon === "flame") {
    return (
      <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 29c-5 0-8-3.5-8-8 0-5 4-7 5-12 3 2 3 5 3 5s1.5-3 4-5c2 4 4 7 4 12 0 4.5-3 8-8 8z" />
        <path d="M16 29c-2 0-3.5-1.5-3.5-3.5S14 22 16 20c2 2 3.5 3.5 3.5 5.5S18 29 16 29z" />
      </svg>
    );
  }
  return (
    <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="7" r="3" />
      <path d="M16 11v8M10 15l6 4 6-4" />
      <path d="M5 26c3-4 7-5 11-5s8 1 11 5z" />
    </svg>
  );
}

export function PdpCraftDetails({ product, onAddCrossSell }: PdpCraftDetailsProps) {
  const [addedId, setAddedId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCrossSellAdd = (item: PdpCrossSellItem) => {
    onAddCrossSell(item);
    setAddedId(item.id);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className={styles.pad}>
      <div className={styles.two}>
        <section className={styles.sec}>
          <h2 className={styles.h2}>How it smells</h2>
          <p className={styles.topn}>
            <span>{product.smell.noteLabel}</span>
            <b>{product.smell.noteTitle}</b>
          </p>
          <div className={styles.str} role="img" aria-label={product.smell.strengthAriaLabel}>
            <div className={styles.tr}>
              <i style={{ width: `${product.smell.strengthPercent}%` }} />
            </div>
            <div className={styles.lb}>
              <span>Light</span>
              <span>Medium</span>
              <span>Strong</span>
            </div>
          </div>
          <p className={styles.feel}>
            <b>Feels like:</b> {product.smell.feelsLike}
          </p>
        </section>

        <section className={styles.sec}>
          <h2 className={styles.h2}>What’s inside</h2>
          <ul className={styles.ins}>
            {product.inside.ingredients.map((item) => (
              <li key={item}>
                <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M6 26C6 14 14 6 27 5c-1 13-9 21-21 21z" />
                  <path d="M6 26L18 14" />
                </svg>
                {item}
              </li>
            ))}
          </ul>

          <dl className={styles.why2}>
            {product.inside.craftNotes.map((note) => (
              <div key={note.term}>
                <dt>{note.term}</dt>
                <dd>{note.detail}</dd>
              </div>
            ))}
          </dl>

          <ul className={styles.not}>
            <li>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M5.6 18.4L18.4 5.6" />
              </svg>
              {product.inside.notInside}
            </li>
          </ul>
        </section>
      </div>

      <section className={styles.sec}>
        <h2 className={styles.h2}>How to use</h2>
        <ol className={styles.use}>
          {product.howToUse.map((step) => (
            <li key={step.label}>
              <i>
                <StepIcon icon={step.icon} />
              </i>
              {step.label}
            </li>
          ))}
        </ol>
      </section>

      <section className={`${styles.sec} ${styles.trust}`}>
        <div className={styles.bdg}>
          <img
            src={product.trust.badgesImage}
            alt={product.trust.badgesAlt}
            width={900}
            height={179}
            loading="lazy"
            decoding="async"
          />
        </div>
        <ul className={styles.blab}>
          {product.trust.badgeLabels.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
        <ul className={styles.chips}>
          <li>
            <span>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9h14l-3-3M20 15H6l3 3" />
              </svg>
              Exchange in 24 hrs
            </span>
          </li>
          <li>
            <a href={product.trust.whatsappUrl} target="_blank" rel="noopener noreferrer">
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 20l1.2-3.6A8 8 0 1 1 8 19z" />
                <path d="M9 8.5c0 3.5 2.5 6.5 6.3 6.6l.9-1.5-1.8-.9-.9.8c-1-.4-2-1.4-2.4-2.4l.8-.9-.9-1.8-1.5.8" />
              </svg>
              WhatsApp help
            </a>
          </li>
          <li>
            <span>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2.5 6.5h12v10h-12zM14.5 9.5h4l3 3.5v3.5h-7" />
                <circle cx="6.5" cy="17.5" r="1.8" />
                <circle cx="17.5" cy="17.5" r="1.8" />
              </svg>
              Ships in 24 hours · Delivered in 3–4 days
            </span>
          </li>
        </ul>
      </section>

      <div className={styles.two}>
        <section className={styles.sec}>
          <h2 className={styles.h2}>Questions</h2>
          <div className={styles.faq}>
            {product.faqs.map((faq) => (
              <details key={faq.question}>
                <summary>
                  <span>
                    {faq.question}
                    {faq.hindiQuestion ? <small lang="hi">{faq.hindiQuestion}</small> : null}
                  </span>
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}

            <details id="product-details">
              <summary>
                <span>
                  Product details<small>Origin, maker, best before</small>
                </span>
              </summary>
              <dl className={styles.spec}>
                {product.productSpecs.map((spec) => (
                  <div key={spec.term} style={{ display: "contents" }}>
                    <dt>{spec.term}</dt>
                    <dd>{spec.detail}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>
        </section>

        <section className={styles.sec}>
          <h2 className={styles.h2}>Goes well with</h2>
          <div className={styles.xs}>
            {product.goesWellWith.map((item) => {
              const isAdded = addedId === item.id;
              return (
                <article key={item.id} className={styles.xc}>
                  <StoreLink className={styles.xa} href={item.href}>
                    <img
                      src={item.image}
                      alt={item.name}
                      width={400}
                      height={500}
                      loading="lazy"
                      decoding="async"
                    />
                    <h3>
                      {item.name}
                      {item.subtitle ? <small>{item.subtitle}</small> : null}
                    </h3>
                  </StoreLink>
                  <div className={styles.xcBody}>
                    <p>₹{item.price.toLocaleString("en-IN")}</p>
                    <button
                      type="button"
                      className={isAdded ? styles.addedBtn : undefined}
                      onClick={() => handleCrossSellAdd(item)}
                    >
                      {isAdded ? "✓ Added" : "Add"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
