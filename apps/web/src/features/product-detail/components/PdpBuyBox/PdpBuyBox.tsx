import { useMemo } from "react";
import {
  formatInr,
  formatOfferRewardLabel,
  getDeliveryEstimate,
  type StorefrontOffer,
  type StorefrontProductFull,
  type StorefrontSiteSettings,
  type StorefrontTrustFact,
  type StorefrontVariant,
} from "@repo/shared";
import { StoreIcon } from "@/components/icons";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import styles from "./PdpBuyBox.module.css";

interface PdpBuyBoxProps {
  product: StorefrontProductFull;
  selectedVariant: StorefrontVariant;
  pdpTrustChips: StorefrontTrustFact[];
  settings?: StorefrontSiteSettings;
  offers: StorefrontOffer[];
  onSelectVariant: (variantId: string) => void;
  onAddSelected: () => void;
  onScrollToReviews: () => void;
  onOpenSeeWhy: () => void;
}

export function PdpBuyBox({
  product,
  selectedVariant,
  pdpTrustChips,
  settings,
  offers,
  onSelectVariant,
  onAddSelected,
  onScrollToReviews,
  onOpenSeeWhy,
}: PdpBuyBoxProps) {
  const delivery = useMemo(
    () =>
      getDeliveryEstimate(
        settings?.minDispatchDays ?? 2,
        settings?.maxDispatchDays ?? 4,
      ),
    [settings?.minDispatchDays, settings?.maxDispatchDays],
  );

  const hasDiscount =
    Boolean(selectedVariant.compareAtPrice) &&
    (selectedVariant.compareAtPrice ?? 0) > selectedVariant.price;
  const savedPct =
    hasDiscount && selectedVariant.compareAtPrice
      ? Math.round(
          ((selectedVariant.compareAtPrice - selectedVariant.price) /
            selectedVariant.compareAtPrice) *
            100,
        )
      : 0;

  const perStick =
    selectedVariant.stickCount && selectedVariant.stickCount > 0
      ? (selectedVariant.price / selectedVariant.stickCount).toFixed(2)
      : null;

  const isOutOfStock = selectedVariant.stockCount <= 0;

  return (
    <div className={styles.pad}>
      {product.primaryCategory ? (
        <nav className={styles.crumb} aria-label="Product category">
          <StoreLink href="/products">Incense</StoreLink>
          <span aria-hidden="true">/</span>
          <StoreLink
            href={`/products?category=${encodeURIComponent(product.primaryCategory.slug)}`}
          >
            {product.primaryCategory.name}
          </StoreLink>
        </nav>
      ) : null}

      <div className={styles.nm}>
        <h1>
          {product.name}
          <span className={styles.vh}> – STC Bamboo-Less Incense Sticks</span>
        </h1>
        <span className={styles.nmPrice}>{formatInr(selectedVariant.price)}</span>
      </div>

      {product.hindiName || product.subtitle ? (
        <p className={styles.hi} lang={product.hindiName ? "hi" : undefined}>
          {[product.hindiName, product.subtitle].filter(Boolean).join(" · ")}
        </p>
      ) : null}

      <button type="button" className={styles.rv} onClick={onScrollToReviews}>
        {product.ratingCount > 0 ? (
          <>
            <span className={styles.st5} aria-hidden="true">
              ★★★★★
            </span>
            <span>
              {product.ratingAvg.toFixed(1)} ·{" "}
              {product.ratingCount.toLocaleString("en-IN")} reviews
            </span>
          </>
        ) : (
          <>
            <span className={styles.st5} aria-hidden="true">
              ✦
            </span>
            <span>New scent · Be the first to review</span>
          </>
        )}
      </button>

      <nav className={styles.sz} aria-label="Choose your pack size">
        {product.variants.map((variant) => {
          const isSelected = variant.id === selectedVariant.id;
          return (
            <button
              key={variant.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectVariant(variant.id)}
            >
              {variant.isDefault ? <span className={styles.tag}>Popular</span> : null}
              <img
                src={resolveDisplayMediaUrl(product.primaryImage)}
                alt={`${product.name} ${variant.title}`}
              />
              <span>{variant.title}</span>
              <small>
                {formatInr(variant.price)}
                {variant.compareAtPrice && variant.compareAtPrice > variant.price ? (
                  <s>{formatInr(variant.compareAtPrice)}</s>
                ) : null}
              </small>
              {variant.stickCount ? <em>{variant.stickCount} sticks</em> : null}
            </button>
          );
        })}
      </nav>

      <p className={styles.pr}>
        <strong>{formatInr(selectedVariant.price)}</strong>
        {hasDiscount && selectedVariant.compareAtPrice ? (
          <>
            <s className={styles.was}>
              <span className={styles.vh}>Was </span>
              {formatInr(selectedVariant.compareAtPrice)}
            </s>
            {savedPct > 0 ? <span className={styles.off}>{savedPct}% off</span> : null}
          </>
        ) : null}
        <i className={styles.brk} />
        {perStick ? <span className={styles.unitVal}>₹{perStick} / stick</span> : null}
        <button type="button" className={styles.why} onClick={onOpenSeeWhy}>
          Why pure?
        </button>
      </p>

      <button
        type="button"
        className={styles.cta}
        disabled={isOutOfStock}
        onClick={onAddSelected}
      >
        {isOutOfStock
          ? "Currently out of stock"
          : `Add to Bag · ${formatInr(selectedVariant.price)}`}
      </button>

      <p className={styles.fee}>
        {settings?.prepaidShippingLabel ?? "Pay online: free delivery"} ·{" "}
        {settings?.codShippingLabel ?? "Cash on delivery: ₹50 extra"}
      </p>

      {settings?.whatsappUrl ? (
        <a
          href={settings.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.wa}
        >
          <StoreIcon name="whatsapp" className={styles.icon} />
          <span>Questions about this scent? Chat on WhatsApp</span>
        </a>
      ) : null}

      {pdpTrustChips.length > 0 ? (
        <ul className={styles.ic4}>
          {pdpTrustChips.slice(0, 4).map((chip) => (
            <li key={chip.id}>
              <StoreIcon name={chip.iconName ?? "bambooless"} className={styles.icon} />
              <span>{chip.title}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {offers.length > 0 ? (
        <section className={styles.box}>
          <div className={styles.bxi}>
            <strong>Cart Offers Available Automatically</strong>
            <p className={styles.sv}>
              {offers
                .slice(0, 2)
                .map((o) => `${o.title} (${formatOfferRewardLabel(o)})`)
                .join(" · ")}
            </p>
          </div>
        </section>
      ) : null}

      <section className={styles.dl} aria-label="Estimated delivery dates">
        <ol>
          <li>
            <StoreIcon name="bag" className={styles.icon} />
            <b>Ordered</b>
            <span>{delivery.today}</span>
          </li>
          <li>
            <StoreIcon name="truck" className={styles.icon} />
            <b>Dispatched</b>
            <span>{settings?.shipsInLabel ?? "Within 24h"}</span>
          </li>
          <li>
            <StoreIcon name="box" className={styles.icon} />
            <b>Delivered</b>
            <span>{delivery.window}</span>
          </li>
        </ol>
      </section>
    </div>
  );
}
