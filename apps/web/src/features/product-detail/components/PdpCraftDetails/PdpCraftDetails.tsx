import {
  formatInr,
  type StorefrontFaq,
  type StorefrontProductCard,
  type StorefrontProductFull,
  type StorefrontSiteSettings,
  type StorefrontTrustFact,
} from "@repo/shared";
import { StoreIcon } from "@/components/icons";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import styles from "./PdpCraftDetails.module.css";

interface PdpCraftDetailsProps {
  product: StorefrontProductFull;
  faqs: StorefrontFaq[];
  relatedProducts: StorefrontProductCard[];
  policies: StorefrontTrustFact[];
  settings?: StorefrontSiteSettings;
}

export function PdpCraftDetails({
  product,
  faqs,
  relatedProducts,
  policies,
  settings,
}: PdpCraftDetailsProps) {
  const addToCart = useUiStore((s) => s.addToCart);

  const traitMeters = product.specs.filter((s) => s.kind === "TRAIT_METER");
  const hasSmellSection = product.notes.length > 0 || traitMeters.length > 0;
  const hasInsideSection = product.ingredients.length > 0 || product.craftNotes.length > 0;

  return (
    <>
      <div className={styles.pad}>
        {(hasSmellSection || hasInsideSection) ? (
          <div className={hasSmellSection && hasInsideSection ? styles.two : undefined}>
            {hasSmellSection ? (
              <section className={styles.sec}>
                <h2 className={styles.h2}>How it smells</h2>
                {product.notes.length > 0 ? (
                  <div style={{ display: "grid", gap: 10 }}>
                    {product.notes.map((n) => (
                      <p key={n.id} className={styles.topn}>
                        <span>{n.stage}</span>
                        <b>{n.title}</b>
                        {n.description ? (
                          <small style={{ color: "var(--mu)", fontSize: 13 }}>
                            {n.description}
                          </small>
                        ) : null}
                      </p>
                    ))}
                  </div>
                ) : null}

                {traitMeters.length > 0 ? (
                  <div className={styles.str}>
                    {traitMeters.map((m) => (
                      <div key={m.id} className={styles.tr}>
                        <div className={styles.lb}>
                          <span>{m.label}</span>
                          <b>{m.value ?? ""}</b>
                        </div>
                        <div
                          style={{
                            height: 7,
                            borderRadius: 999,
                            background: "var(--band)",
                            overflow: "hidden",
                            marginTop: 4,
                          }}
                        >
                          <div
                            style={{
                              height: "100%",
                              width: `${Math.min(5, Math.max(1, m.score ?? 4)) * 20}%`,
                              background: "var(--br)",
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {product.quote ? <p className={styles.feel}>“{product.quote}”</p> : null}
              </section>
            ) : null}

            {hasInsideSection ? (
              <section className={styles.sec}>
                <h2 className={styles.h2}>What&apos;s inside</h2>
                {product.ingredients.length > 0 ? (
                  <ul className={styles.ins}>
                    {product.ingredients.map((ing) => (
                      <li key={ing.id}>
                        <StoreIcon name="leaf" className={styles.icon} />
                        <div>
                          <b>
                            {ing.name} · {ing.role}
                          </b>
                          {ing.description ? <p>{ing.description}</p> : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {product.craftNotes.length > 0 ? (
                  <dl className={styles.why2}>
                    {product.craftNotes.map((cn) => (
                      <div key={cn.id}>
                        <dt>{cn.title}</dt>
                        <dd>{cn.body}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                <ul className={styles.not}>
                  <li>
                    <StoreIcon name="no-coal" className={styles.icon} />
                    <span>Zero charcoal dust · Zero bamboo stick inside</span>
                  </li>
                </ul>
              </section>
            ) : null}
          </div>
        ) : null}

        {product.usageSteps.length > 0 ? (
          <section className={styles.sec}>
            <h2 className={styles.h2}>How to use</h2>
            <ol className={styles.use}>
              {product.usageSteps.map((step) => (
                <li key={step.id}>
                  <StoreIcon name="flame" className={styles.icon} />
                  <div>
                    <b>
                      {step.stepNumber}. {step.title}
                    </b>
                    <p>{step.instruction}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </div>

      <div className={styles.pad}>
        <section className={`${styles.sec} ${styles.trust}`}>
          <div className={styles.bdg}>
            <b>Pure Craft Promise</b>
            <p>{product.description}</p>
          </div>

          {policies.length > 0 ? (
            <ul className={styles.blab}>
              {policies.map((p) => (
                <li key={p.id}>
                  <strong>{p.title}:</strong> {p.subtitle}
                </li>
              ))}
            </ul>
          ) : null}

          <ul className={styles.chips}>
            <li>
              <StoreIcon name="swap" className={styles.icon} />
              <span>{settings?.exchangeWindowHours ?? 24}h Damage Swap</span>
            </li>
            {settings?.whatsappUrl ? (
              <li>
                <a href={settings.whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <StoreIcon name="whatsapp" className={styles.icon} />
                  <span>WhatsApp Support</span>
                </a>
              </li>
            ) : null}
            <li>
              <StoreIcon name="truck" className={styles.icon} />
              <span>{settings?.deliveryWindowLabel ?? "Delivered in 2–4 days"}</span>
            </li>
          </ul>
        </section>

        <div className={faqs.length > 0 ? styles.two : undefined}>
          {faqs.length > 0 ? (
            <section className={styles.sec}>
              <h2 className={styles.h2}>Questions</h2>
              <div className={styles.faq}>
                {faqs.map((faq, idx) => (
                  <details key={faq.id} open={idx === 0}>
                    <summary>{faq.question}</summary>
                    <p>{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}

          <section className={styles.sec}>
            <h2 className={styles.h2}>Product details</h2>
            <dl className={styles.spec}>
              {product.burnTime ? (
                <div>
                  <dt>Burn Time</dt>
                  <dd>{product.burnTime}</dd>
                </div>
              ) : null}
              {product.stickLength ? (
                <div>
                  <dt>Stick Size</dt>
                  <dd>{product.stickLength}</dd>
                </div>
              ) : null}
              {product.netWeight ? (
                <div>
                  <dt>Net Quantity</dt>
                  <dd>{product.netWeight}</dd>
                </div>
              ) : null}
              {product.scentGroup ? (
                <div>
                  <dt>Scent Profile</dt>
                  <dd>{product.scentGroup}</dd>
                </div>
              ) : null}
            </dl>
          </section>
        </div>

        {relatedProducts.length > 0 ? (
          <section className={styles.sec}>
            <h2 className={styles.h2}>Goes well with</h2>
            <div className={styles.xs}>
              {relatedProducts.map((item) => {
                const defaultVar =
                  item.variants.find((v) => v.isDefault) ?? item.variants[0];
                if (!defaultVar) return null;
                return (
                  <article key={item.id} className={styles.xc}>
                    <StoreLink href={`/products/${item.slug}`} className={styles.xa}>
                      <img
                        src={resolveDisplayMediaUrl(item.primaryImage)}
                        alt={item.name}
                        loading="lazy"
                      />
                    </StoreLink>
                    <div className={styles.xcBody}>
                      <h3>
                        <StoreLink href={`/products/${item.slug}`}>
                          {item.shortTitle ?? item.name}
                        </StoreLink>
                      </h3>
                      <p>
                        {defaultVar.title} · {formatInr(defaultVar.price)}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            id: defaultVar.id,
                            productId: item.id,
                            slug: item.slug,
                            title: item.name,
                            variantTitle: defaultVar.title,
                            price: defaultVar.price,
                            image: item.primaryImage,
                          })
                        }
                      >
                        + Add to Bag
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
