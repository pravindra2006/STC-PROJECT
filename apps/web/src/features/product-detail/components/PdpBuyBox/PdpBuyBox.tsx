import { useMemo } from "react";
import { APP_TIMEZONE, type StorefrontProductDetail, type StorefrontVariant } from "@repo/shared";
import { StoreIcon } from "@/components/icons/StoreIcon";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import styles from "./PdpBuyBox.module.css";

function getDeliveryEstimate(minDays: number, maxDays: number) {
  const now = new Date();
  const addDays = (days: number) => {
    const d = new Date(now.getTime() + days * 86_400_000);
    const weekday = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      timeZone: APP_TIMEZONE,
    }).format(d);
    return weekday === "Sun" ? new Date(d.getTime() + 86_400_000) : d;
  };
  const fmt = (d: Date, withMonth: boolean) =>
    new Intl.DateTimeFormat("en-IN", {
      weekday: "short",
      day: "numeric",
      ...(withMonth ? { month: "short" } : {}),
      timeZone: APP_TIMEZONE,
    }).format(d);

  const a = addDays(Math.max(1, minDays));
  const b = addDays(Math.max(minDays, maxDays));
  const monthA = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: APP_TIMEZONE,
  }).format(a);
  const monthB = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: APP_TIMEZONE,
  }).format(b);

  return {
    today: fmt(now, true),
    window:
      a.getDate() === b.getDate()
        ? fmt(b, true)
        : `${fmt(a, monthA !== monthB)} – ${fmt(b, true)}`,
  };
}

type PdpBuyBoxProps = {
  product: StorefrontProductDetail["product"];
  selectedVariant: StorefrontVariant | null;
  selectedRefillScent: string;
  onSelectVariant: (variantId: string) => void;
  onSelectRefillScent: (scent: string) => void;
  onAddSelected: () => void;
  onAddUpsell: () => void;
  onOpenSeeWhy: () => void;
};

export function PdpBuyBox({
  product,
  selectedVariant,
  selectedRefillScent,
  onSelectVariant,
  onSelectRefillScent,
  onAddSelected,
  onAddUpsell,
  onOpenSeeWhy,
}: PdpBuyBoxProps) {
  const activePrice = selectedVariant?.price ?? product.price;
  const activeCompareAt =
    selectedVariant?.compareAtPrice ?? product.compareAtPrice;
  const hasDiscount =
    typeof activeCompareAt === "number" && activeCompareAt > activePrice;
  const savings = hasDiscount ? activeCompareAt - activePrice : 0;
  const discountPct = hasDiscount
    ? Math.round(((activeCompareAt - activePrice) / activeCompareAt) * 100)
    : 0;

  const highlightSpecs = product.specs
    .filter((s) => s.kind === "HIGHLIGHT_ICON")
    .slice(0, 4);

  const delivery = useMemo(() => getDeliveryEstimate(3, 4), []);

  const subline =
    product.hindiLine ??
    (product.hindiName && product.tagline
      ? `${product.hindiName} · ${product.tagline}`
      : product.hindiName ?? product.tagline ?? product.shortDescription);

  return (
    <div className={styles.pad}>
      <div className={styles.nm}>
        <h1>
          {product.name}
          {product.fullName && product.fullName !== product.name && (
            <span className={styles.vh}> – {product.fullName}</span>
          )}
        </h1>
        <span className={styles.nmPrice}>
          ₹{activePrice.toLocaleString("en-IN")}
        </span>
      </div>

      {subline && (
        <p className={styles.hi} lang={product.hindiLine || product.hindiName ? "hi" : undefined}>
          {subline}
        </p>
      )}

      {(product.rating > 0 || product.reviewCount > 0) && (
        <a
          href="#reviews"
          className={styles.rv}
          aria-label={
            product.ratingAriaLabel ??
            `${product.rating.toFixed(1)} stars, ${product.reviewCount} reviews`
          }
        >
          <span className={styles.st5} aria-hidden="true">
            ★★★★★
          </span>
          {product.rating.toFixed(1)}
          {product.reviewCount > 0 ? ` · ${product.reviewCount} reviews` : ""}
        </a>
      )}

      {product.variants.length > 0 && (
        <nav className={styles.sz} aria-label="Choose your pack">
          {product.variants.map((variant) => {
            const selected = selectedVariant?.id === variant.id;
            const thumb = resolveDisplayMediaUrl(
              variant.imageUrl ?? product.primaryImageUrl,
              "products",
              product.id,
            );
            return (
              <button
                key={variant.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectVariant(variant.id)}
              >
                {variant.badge && (
                  <span className={styles.tag}>{variant.badge}</span>
                )}
                {thumb && <img src={thumb} alt="" loading="lazy" />}
                {variant.label}
                <small>
                  ₹{variant.price.toLocaleString("en-IN")}
                  {variant.compareAtPrice &&
                    variant.compareAtPrice > variant.price && (
                      <> <s>₹{variant.compareAtPrice.toLocaleString("en-IN")}</s></>
                    )}
                </small>
                {(variant.pricePerUnitLabel || variant.freeNote || variant.unitName) && (
                  <em>
                    {variant.pricePerUnitLabel ?? variant.freeNote ?? variant.unitName}
                  </em>
                )}
              </button>
            );
          })}
        </nav>
      )}

      {selectedVariant?.isRefillPack && product.refillScents.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              marginBottom: 6,
              color: "var(--ink)",
            }}
          >
            Refill scent: {selectedRefillScent}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {product.refillScents.map((scent) => {
              const active = selectedRefillScent === scent.name;
              return (
                <button
                  key={scent.id}
                  type="button"
                  onClick={() => onSelectRefillScent(scent.name)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 999,
                    border: active
                      ? "1.5px solid var(--br)"
                      : "1px solid var(--ln)",
                    background: active ? "var(--band)" : "#fff",
                    fontSize: 13,
                    fontWeight: active ? 700 : 500,
                    cursor: "pointer",
                  }}
                >
                  {scent.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className={styles.pr}>
        <strong>₹{activePrice.toLocaleString("en-IN")}</strong>
        {hasDiscount && activeCompareAt !== null && (
          <>
            <s className={styles.was}>
              <span className={styles.vh}>Was </span>₹
              {activeCompareAt.toLocaleString("en-IN")}
            </s>
            {savings > 0 && (
              <span className={styles.off}>
                Save ₹{savings.toLocaleString("en-IN")} ({discountPct}%)
              </span>
            )}
          </>
        )}
        <i className={styles.brk} />
        {selectedVariant?.pricePerUnitLabel ? (
          <span className={styles.unitVal}>{selectedVariant.pricePerUnitLabel}</span>
        ) : selectedVariant?.prepaidPrice &&
          selectedVariant.prepaidPrice < activePrice ? (
          <span className={styles.unitVal}>
            Prepaid ₹{selectedVariant.prepaidPrice.toLocaleString("en-IN")}
          </span>
        ) : null}
        {product.seeWhy && (
          <>
            {" "}
            <button
              type="button"
              className={styles.why}
              aria-haspopup="dialog"
              onClick={onOpenSeeWhy}
            >
              See why
            </button>
          </>
        )}
      </p>

      <button type="button" className={styles.cta} onClick={onAddSelected}>
        Add to cart · ₹{activePrice.toLocaleString("en-IN")}
      </button>

      <p className={styles.fee}>
        {product.prepaidShippingLabel} · {product.codShippingLabel}
      </p>

      {product.whatsappUrl && (
        <a
          href={product.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.wa}
        >
          <StoreIcon name="whatsapp" className={styles.icon} />
          Questions? WhatsApp us
        </a>
      )}

      {highlightSpecs.length > 0 && (
        <ul className={styles.ic4}>
          {highlightSpecs.map((spec) => (
            <li key={spec.id}>
              <StoreIcon
                name={spec.iconKey ?? "spark"}
                className={styles.icon}
              />
              <span>{spec.label}</span>
            </li>
          ))}
        </ul>
      )}

      {product.upsellBundle ? (
        <section className={styles.box}>
          <h2>
            <StoreLink
              href={product.upsellBundle.href}
              style={{ color: "inherit", textDecoration: "none" }}
            >
              {product.upsellBundle.title}
            </StoreLink>
          </h2>
          <div className={styles.bxi}>
            <StoreLink href={product.upsellBundle.href}>
              <img
                src={resolveDisplayMediaUrl(
                  product.upsellBundle.imageUrl,
                  "products",
                  product.upsellBundle.targetProductId,
                )}
                alt={product.upsellBundle.title}
                loading="lazy"
              />
            </StoreLink>
          </div>
          {product.upsellBundle.subtitle && (
            <p className={styles.sv}>{product.upsellBundle.subtitle}</p>
          )}
          <button type="button" className={styles.btn2} onClick={onAddUpsell}>
            {product.upsellBundle.ctaLabel}
          </button>
        </section>
      ) : product.boxNudgeTitle ? (
        <section className={styles.box}>
          <h2>{product.boxNudgeTitle}</h2>
          {product.boxNudgeSubtitle && (
            <p className={styles.sv}>{product.boxNudgeSubtitle}</p>
          )}
          <StoreLink
            href={
              product.boxNudgeHref ?? "/pages/999-combo-free-chandan-attar-spray"
            }
            className={styles.btn2}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textDecoration: "none",
            }}
          >
            Build your 3-pack →
          </StoreLink>
        </section>
      ) : null}

      <section className={styles.dl} aria-label="Delivery dates">
        <ol>
          <li>
            <i>
              <StoreIcon name="bag" className={styles.icon} />
            </i>
            <b>Order today</b>
            <span>{delivery.today}</span>
          </li>
          <li>
            <i>
              <StoreIcon name="truck" className={styles.icon} />
            </i>
            <b>Dispatched</b>
            <span>within 24 hours</span>
          </li>
          <li>
            <i>
              <StoreIcon name="box" className={styles.icon} />
            </i>
            <b>Arrives</b>
            <span>{delivery.window}</span>
          </li>
        </ol>
        <p>
          {product.shipsInLabel}. {product.deliveryWindowLabel}.
        </p>
      </section>
    </div>
  );
}
