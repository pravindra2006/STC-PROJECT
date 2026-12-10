import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  MATERIAL_CRAFT_NOTES,
  PURPOSE_LABELS,
  SCENT_TRAIT_METRICS,
  STICK_BENEFITS,
  STICK_INGREDIENTS,
  TRUST_POLICIES,
  WHY_FAMILY_QUOTES,
  WHY_PRICE_QUOTES,
} from "../../data/incense";
import { BUYER_REVIEWS_BY_SCENT } from "../../data/reviews";
import type { IncensePackVariant, IncenseProduct, ScentName } from "../../types";
import styles from "./SeeWhyDialog.module.css";

interface SeeWhyDialogProps {
  product: IncenseProduct | null;
  pack: IncensePackVariant | null;
  primaryCtaLabel?: string;
  primaryCtaDisabled?: boolean;
  onClose: () => void;
  onAddToCart: (product: IncenseProduct, pack: IncensePackVariant) => void;
  onStartBox?: (scent: ScentName) => void;
}

type AccordionKey = "cost" | "smell" | "fit" | "family" | "trust";

const NOTE_TIME_LABELS: Record<"Top" | "Middle" | "Base", string> = {
  Top: "First",
  Middle: "Then",
  Base: "Stays",
};

export function SeeWhyDialog({
  product,
  pack,
  primaryCtaLabel,
  primaryCtaDisabled = false,
  onClose,
  onAddToCart,
  onStartBox,
}: SeeWhyDialogProps) {
  const [openKey, setOpenKey] = useState<AccordionKey | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!product || !pack) return;
    if (bodyRef.current) bodyRef.current.scrollTop = 0;

    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [product, pack, onClose]);

  const scentBuyerPhotos = useMemo(() => {
    if (!product) return [];
    return BUYER_REVIEWS_BY_SCENT[product.name]
      .filter((r): r is typeof r & { photoImage: string } => Boolean(r.photoImage))
      .slice(0, 7);
  }, [product]);

  if (!product || !pack) return null;

  const perStick = (pack.price / pack.quantity).toFixed(2);
  const goodForList = product.purposeFacets
    .map((f) => PURPOSE_LABELS[f])
    .filter(Boolean)
    .join(", ");
  const smellSummary = product.notesLayers.map((l) => l.value).join(", ");
  const costSummary = `${pack.quantity} handmade sticks, ₹${perStick} each`;

  const toggleSection = (key: AccordionKey) => {
    setOpenKey((prev) => (prev === key ? null : key));
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <section
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="see-why-title"
      >
        <div className={styles.grab} aria-hidden="true" />
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          aria-label="Close"
          onClick={onClose}
        >
          ×
        </button>

        <div className={styles.header}>
          <h2 id="see-why-title">
            {product.name}, {pack.quantity} sticks: ₹{pack.price}
          </h2>
        </div>

        <div ref={bodyRef} className={styles.body}>
          <p className={styles.lead}>₹{perStick} for one handmade stick.</p>

          {pack.quantity === 100 ? (
            <p className={styles.freeStandBanner}>
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M2 9h12c0 3-2.5 5-6 5s-6-2-6-5zM8 9V1.5" />
              </svg>
              <span>
                <b>Free ceramic stand</b> with 100 sticks
              </span>
            </p>
          ) : null}

          <div className={styles.accordionGroup}>
            <div className={clsx(styles.accItem, openKey === "cost" && styles.accOpen)}>
              <button
                type="button"
                className={styles.accSummary}
                aria-expanded={openKey === "cost"}
                onClick={() => toggleSection("cost")}
              >
                <span className={styles.accTitleWrap}>
                  <b>Why does it cost this much?</b>
                  <small>{costSummary}</small>
                </span>
              </button>
              {openKey === "cost" ? (
                <div className={styles.accBody}>
                  <div className={styles.benefitsBox}>
                    <p className={styles.benefitsHeading}>
                      You pay for what goes into each stick:
                    </p>
                    {STICK_BENEFITS.map((item) => (
                      <p key={item} className={styles.benefitItem}>
                        <span aria-hidden="true">✓</span>
                        {item}
                      </p>
                    ))}
                  </div>

                  <dl className={styles.mathList}>
                    <dt>You get</dt>
                    <dd>{pack.quantity} handmade sticks</dd>
                    {pack.quantity === 100 ? (
                      <>
                        <dt>Ceramic stand</dt>
                        <dd>Free</dd>
                      </>
                    ) : null}
                    <dt>One stick</dt>
                    <dd>₹{perStick}</dd>
                    <dt>One stick burns</dt>
                    <dd>40+ minutes</dd>
                    <dt>Want to pay less?</dt>
                    <dd>Any 3 packs of 100 for ₹1,099. That is ₹3.66 a stick.</dd>
                  </dl>

                  <p className={styles.subHeading}>What you pay for</p>
                  <img
                    className={styles.matImage}
                    src="/assets/incense/sgc-mat.webp"
                    alt="Wood, herbs, powder and resin beside a stack of sticks"
                    width={560}
                    height={184}
                    loading="lazy"
                    decoding="async"
                  />

                  <p className={styles.subHeading}>In every stick</p>
                  <p className={styles.ingredients}>
                    {STICK_INGREDIENTS.map((ing) => (
                      <span key={ing}>{ing}</span>
                    ))}
                  </p>

                  <dl className={styles.materialList}>
                    {MATERIAL_CRAFT_NOTES.map((note) => (
                      <div key={note.term}>
                        <dt>{note.term}</dt>
                        <dd>{note.detail}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className={styles.noBamboo}>No bamboo inside. No charcoal.</p>

                  <p className={styles.subHeading}>Buyers on the price</p>
                  <div className={styles.quoteStrip}>
                    {WHY_PRICE_QUOTES.map((q) => (
                      <figure key={q.author}>
                        <img
                          src={q.image}
                          alt={q.alt}
                          width={218}
                          height={218}
                          loading="lazy"
                          decoding="async"
                        />
                        <figcaption>
                          {q.quote}
                          <b>
                            {q.author} <i aria-hidden="true">★★★★★</i>
                          </b>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className={clsx(styles.accItem, openKey === "smell" && styles.accOpen)}>
              <button
                type="button"
                className={styles.accSummary}
                aria-expanded={openKey === "smell"}
                onClick={() => toggleSection("smell")}
              >
                <span className={styles.accTitleWrap}>
                  <b>How does {product.name} smell?</b>
                  <small>{smellSummary}</small>
                </span>
              </button>
              {openKey === "smell" ? (
                <div className={styles.accBody}>
                  <dl className={styles.materialList}>
                    {product.notesLayers.map((layer) => (
                      <div key={layer.label}>
                        <dt>{NOTE_TIME_LABELS[layer.label]}</dt>
                        <dd>{layer.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <ul className={styles.traitList}>
                    {SCENT_TRAIT_METRICS.map((metric) => (
                      <li key={metric.label} aria-label={metric.ariaLabel}>
                        <span>{metric.label}</span>
                        <em>
                          {metric.dots.map((state, idx) => (
                            <i
                              key={idx}
                              className={clsx(
                                state === "half" && styles.dotHalf,
                                state === "empty" && styles.dotEmpty,
                              )}
                            />
                          ))}
                        </em>
                        <b>{metric.valueText}</b>
                      </li>
                    ))}
                  </ul>

                  {scentBuyerPhotos.length > 0 ? (
                    <>
                      <p className={styles.subHeading}>{product.name} buyers</p>
                      <div className={styles.quoteStrip}>
                        {scentBuyerPhotos.map((rev) => (
                          <figure key={rev.author}>
                            <img
                              src={rev.photoImage}
                              alt={`${rev.author}, customer photo`}
                              width={218}
                              height={218}
                              loading="lazy"
                              decoding="async"
                            />
                            <figcaption>
                              “{rev.quote}”
                              <b>
                                {rev.author} <i aria-hidden="true">★★★★★</i>
                              </b>
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className={clsx(styles.accItem, openKey === "fit" && styles.accOpen)}>
              <button
                type="button"
                className={styles.accSummary}
                aria-expanded={openKey === "fit"}
                onClick={() => toggleSection("fit")}
              >
                <span className={styles.accTitleWrap}>
                  <b>Is {product.name} the right one for me?</b>
                  <small>
                    {goodForList ? `Good for ${goodForList.toLowerCase()}` : product.description}
                  </small>
                </span>
              </button>
              {openKey === "fit" ? (
                <div className={styles.accBody}>
                  <dl className={styles.materialList}>
                    <dt>Smells like</dt>
                    <dd>{product.description}</dd>
                    <dt>Good for</dt>
                    <dd>{goodForList || "Daily pooja"}</dd>
                    <dt>Not sure?</dt>
                    <dd>Start with 40 sticks for ₹349, or mix any 3 packs of 100.</dd>
                  </dl>
                </div>
              ) : null}
            </div>

            <div className={clsx(styles.accItem, openKey === "family" && styles.accOpen)}>
              <button
                type="button"
                className={styles.accSummary}
                aria-expanded={openKey === "family"}
                onClick={() => toggleSection("family")}
              >
                <span className={styles.accTitleWrap}>
                  <b>Will my family like it?</b>
                  <small>“my family is pretty happy with this product”</small>
                </span>
              </button>
              {openKey === "family" ? (
                <div className={styles.accBody}>
                  <div className={styles.quoteStrip}>
                    {WHY_FAMILY_QUOTES.map((q) => (
                      <figure key={q.author}>
                        <img
                          src={q.image}
                          alt={q.alt}
                          width={218}
                          height={218}
                          loading="lazy"
                          decoding="async"
                        />
                        <figcaption>
                          {q.quote}
                          <b>
                            {q.author} <i aria-hidden="true">★★★★★</i>
                          </b>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className={clsx(styles.accItem, openKey === "trust" && styles.accOpen)}>
              <button
                type="button"
                className={styles.accSummary}
                aria-expanded={openKey === "trust"}
                onClick={() => toggleSection("trust")}
              >
                <span className={styles.accTitleWrap}>
                  <b>Can I trust Sadhna.co?</b>
                  <small>Cash on delivery. Easy help if it breaks</small>
                </span>
              </button>
              {openKey === "trust" ? (
                <div className={styles.accBody}>
                  <dl className={styles.materialList}>
                    {TRUST_POLICIES.map((p) => (
                      <div key={p.term}>
                        <dt>{p.term}</dt>
                        <dd>{p.detail}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.primaryCta}
            disabled={primaryCtaDisabled}
            onClick={() => {
              onAddToCart(product, pack);
              onClose();
            }}
          >
            {primaryCtaLabel ?? `Add ${product.name}, ₹${pack.price}`}
          </button>
          {onStartBox ? (
            <button
              type="button"
              className={styles.secondaryLink}
              onClick={() => {
                onClose();
                onStartBox(product.name);
              }}
            >
              Any 3 packs for ₹1,099: ₹3.66 a stick
            </button>
          ) : null}
        </div>
      </section>
    </div>
  );
}
