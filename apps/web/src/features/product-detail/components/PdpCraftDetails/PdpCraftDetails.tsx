import { useState } from "react";
import type {
  StorefrontProductDetail,
  StorefrontProductSummary,
} from "@repo/shared";
import { StoreIcon } from "@/components/icons/StoreIcon";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import styles from "./PdpCraftDetails.module.css";

type ProductDetailEntity = StorefrontProductDetail["product"];

type PdpCraftDetailsProps = {
  product: ProductDetailEntity;
  onAddCompanion: (companion: StorefrontProductSummary) => void;
};

export function PdpCraftDetails({
  product,
  onAddCompanion,
}: PdpCraftDetailsProps) {
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const detailSpecs = product.specs.filter((s) => s.kind === "DETAIL_ROW");
  const traitSpecs = product.specs.filter((s) => s.kind === "TRAIT_METER");

  const hasSmellSection =
    Boolean(product.smellNoteTitle) ||
    product.notes.length > 0 ||
    product.smellStrengthPercent !== null ||
    Boolean(product.feelsLike);

  const hasInsideSection =
    product.ingredients.length > 0 ||
    product.craftNotes.length > 0 ||
    Boolean(product.notInsideText);

  const handleCompanionAdd = (item: StorefrontProductSummary) => {
    onAddCompanion(item);
    setAddedIds((prev) => ({ ...prev, [item.id]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [item.id]: false }));
    }, 1500);
  };

  return (
    <>
      <div className={styles.pad}>
        {(hasSmellSection || hasInsideSection) && (
          <div className={hasSmellSection && hasInsideSection ? styles.two : undefined}>
            {hasSmellSection && (
              <section className={styles.sec}>
                <h2 className={styles.h2}>How it smells</h2>

                {product.notes.length > 0 ? (
                  <div style={{ display: "grid", gap: 10 }}>
                    {product.notes.map((n) => (
                      <p key={n.id} className={styles.topn}>
                        {n.cutoutImageUrl && (
                          <img
                            src={resolveDisplayMediaUrl(
                              n.cutoutImageUrl,
                              "products",
                              product.id,
                            )}
                            alt={n.value}
                            style={{
                              width: 52,
                              height: 52,
                              objectFit: "contain",
                              marginBottom: 4,
                            }}
                            loading="lazy"
                          />
                        )}
                        <span>{n.label}</span>
                        <b>{n.value}</b>
                      </p>
                    ))}
                  </div>
                ) : product.smellNoteTitle ? (
                  <p className={styles.topn}>
                    <span>{product.smellNoteLabel ?? "Top note"}</span>
                    <b>{product.smellNoteTitle}</b>
                  </p>
                ) : null}

                {product.smellStrengthPercent !== null && (
                  <div
                    className={styles.str}
                    role="img"
                    aria-label={
                      product.smellStrengthLabel ??
                      `Strength ${product.smellStrengthPercent}%`
                    }
                  >
                    <div className={styles.tr}>
                      <i style={{ width: `${product.smellStrengthPercent}%` }} />
                    </div>
                    <div className={styles.lb}>
                      <span>Light</span>
                      <span>Medium</span>
                      <span>Strong</span>
                    </div>
                  </div>
                )}

                {product.feelsLike && (
                  <p className={styles.feel}>
                    <b>Feels like:</b> {product.feelsLike}
                  </p>
                )}
              </section>
            )}

            {hasInsideSection && (
              <section className={styles.sec}>
                <h2 className={styles.h2}>What&apos;s inside</h2>

                {product.ingredients.length > 0 && (
                  <ul className={styles.ins}>
                    {product.ingredients.map((ing) => (
                      <li key={ing.id}>
                        <StoreIcon name="leaf" className={styles.icon} />
                        {ing.name}
                      </li>
                    ))}
                  </ul>
                )}

                {product.craftNotes.length > 0 && (
                  <dl className={styles.why2}>
                    {product.craftNotes.map((cn) => (
                      <div key={cn.id}>
                        <dt>{cn.term}</dt>
                        <dd>{cn.detail}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {product.notInsideText && (
                  <ul className={styles.not}>
                    <li>
                      <StoreIcon name="no-coal" className={styles.icon} />
                      {product.notInsideText}
                    </li>
                  </ul>
                )}
              </section>
            )}
          </div>
        )}

        {product.usageSteps.length > 0 && (
          <section className={styles.sec}>
            <h2 className={styles.h2}>How to use</h2>
            <ol className={styles.use}>
              {product.usageSteps.map((step) => (
                <li key={step.id}>
                  <i>
                    <StoreIcon name={step.iconKey} className={styles.icon} />
                  </i>
                  {step.label}
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      <div className={styles.pad}>
        {(product.trustBadgesImageUrl || product.trustFacts.length > 0) && (
          <section className={`${styles.sec} ${styles.trust}`}>
            {product.trustBadgesImageUrl && (
              <>
                <div className={styles.bdg}>
                  <img
                    src={resolveDisplayMediaUrl(
                      product.trustBadgesImageUrl,
                      "products",
                      product.id,
                    )}
                    alt={product.trustBadgesAlt ?? "IFRA, MSME and Made in India badges"}
                    width={900}
                    height={179}
                    loading="lazy"
                  />
                </div>
                {product.trustBadgeLabels.length > 0 && (
                  <ul className={styles.blab}>
                    {product.trustBadgeLabels.slice(0, 3).map((lbl) => (
                      <li key={lbl}>{lbl}</li>
                    ))}
                  </ul>
                )}
              </>
            )}

            <ul className={styles.chips}>
              <li>
                <span>
                  <StoreIcon name="swap" className={styles.icon} />
                  Exchange in {product.exchangeWindowHours} hrs
                </span>
              </li>
              {product.whatsappUrl && (
                <li>
                  <a
                    href={product.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <StoreIcon name="whatsapp" className={styles.icon} />
                    WhatsApp help
                  </a>
                </li>
              )}
              <li>
                <span>
                  <StoreIcon name="truck" className={styles.icon} />
                  {product.shipsInLabel} · {product.deliveryWindowLabel}
                </span>
              </li>
            </ul>
          </section>
        )}

        {(product.faqs.length > 0 ||
          detailSpecs.length > 0 ||
          traitSpecs.length > 0) && (
          <div
            className={
              product.faqs.length > 0 &&
              (detailSpecs.length > 0 || traitSpecs.length > 0)
                ? styles.two
                : undefined
            }
          >
            {product.faqs.length > 0 && (
              <section className={styles.sec}>
                <h2 className={styles.h2}>Questions</h2>
                <div className={styles.faq}>
                  {product.faqs.map((faq) => (
                    <details key={faq.id} open={faq.defaultOpen}>
                      <summary>
                        <span>
                          {faq.question}
                          {faq.hindiQuestion && (
                            <small lang="hi">{faq.hindiQuestion}</small>
                          )}
                        </span>
                      </summary>
                      <p>{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {(detailSpecs.length > 0 || traitSpecs.length > 0) && (
              <section className={styles.sec}>
                <h2 className={styles.h2}>Product details</h2>
                <dl className={styles.spec}>
                  {traitSpecs.map((ts) => (
                    <div key={ts.id}>
                      <dt>{ts.label}</dt>
                      <dd>{ts.value}</dd>
                    </div>
                  ))}
                  {detailSpecs.map((ds) => (
                    <div key={ds.id}>
                      <dt>{ds.label}</dt>
                      <dd>{ds.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        )}

        {product.goesWellWith.length > 0 && (
          <section className={styles.sec}>
            <h2 className={styles.h2}>Goes well with</h2>
            <div className={styles.xs}>
              {product.goesWellWith.map((item) => {
                const isAdded = Boolean(addedIds[item.id]);
                return (
                  <article key={item.id} className={styles.xc}>
                    <StoreLink href={item.href} className={styles.xa}>
                      <img
                        src={resolveDisplayMediaUrl(
                          item.primaryImageUrl,
                          "products",
                          item.id,
                        )}
                        alt={item.primaryImageAlt ?? item.fullName}
                        width={400}
                        height={500}
                        loading="lazy"
                      />
                      <h3>
                        {item.relationHeading ?? item.name}
                        {!item.relationHeading && item.category?.name && (
                          <small>{item.category.name}</small>
                        )}
                      </h3>
                    </StoreLink>
                    <div className={styles.xcBody}>
                      <p>
                        ₹{item.price.toLocaleString("en-IN")}
                        {item.compareAtPrice && item.compareAtPrice > item.price && (
                          <s
                            style={{
                              marginLeft: 6,
                              fontSize: 13,
                              color: "var(--mu)",
                              fontWeight: 500,
                            }}
                          >
                            ₹{item.compareAtPrice.toLocaleString("en-IN")}
                          </s>
                        )}
                      </p>
                      <button
                        type="button"
                        className={isAdded ? styles.addedBtn : undefined}
                        onClick={() => handleCompanionAdd(item)}
                      >
                        {isAdded ? "Added ✓" : item.relationCtaLabel ?? "Add"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
