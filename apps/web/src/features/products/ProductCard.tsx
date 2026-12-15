import { useState } from "react";
import { formatInr, type StorefrontProductCard } from "@repo/shared";
import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import styles from "./Products.module.css";

export function ProductCard({ product }: { product: StorefrontProductCard }) {
  const defaultIndex = Math.max(
    0,
    product.variants.findIndex((v) => v.isDefault),
  );
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(defaultIndex);
  const [showNotes, setShowNotes] = useState(false);

  const addToCart = useUiStore((s) => s.addToCart);

  const activeVariant =
    product.variants[selectedVariantIdx] ?? product.variants[0] ?? null;

  if (!activeVariant) return null;

  const isOutOfStock = activeVariant.stockCount <= 0;

  return (
    <article className={styles.card}>
      <div
        className={styles.mediaWrap}
        style={product.cardBgColor ? { backgroundColor: product.cardBgColor } : undefined}
      >
        <StoreLink href={`/products/${product.slug}`} className={styles.mediaLink}>
          <img
            src={resolveDisplayMediaUrl(product.primaryImage)}
            alt={product.name}
            loading="lazy"
            decoding="async"
          />
        </StoreLink>

        {product.badge ? <span className={styles.badge}>{product.badge}</span> : null}

        {product.notes.length > 0 ? (
          <>
            {showNotes ? (
              <div className={styles.notesOverlay}>
                <h4 className={styles.notesOverlayTitle}>Fragrance Notes</h4>
                {product.notes.map((note) => (
                  <p key={note.id} className={styles.noteItem}>
                    <strong>{note.stage}:</strong> {note.title}
                    {note.description ? ` — ${note.description}` : ""}
                  </p>
                ))}
              </div>
            ) : null}

            <button
              type="button"
              className={styles.notesToggleBtn}
              aria-pressed={showNotes}
              onClick={() => setShowNotes((prev) => !prev)}
            >
              {showNotes ? "Show Photo" : "Scent Notes"}
            </button>
          </>
        ) : null}
      </div>

      <div className={styles.cardBody}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>
            <StoreLink href={`/products/${product.slug}`}>
              {product.shortTitle ?? product.name}
            </StoreLink>
          </h3>
          {product.hindiName ? (
            <span className={styles.hindi}>{product.hindiName}</span>
          ) : null}
        </div>

        <p className={styles.subtitle}>
          {product.subtitle ?? product.quote ?? product.scentGroup ?? "Bamboo-less incense"}
        </p>

        {product.ratingCount > 0 ? (
          <div className={styles.ratingRow}>
            <span aria-hidden="true">★</span>
            <span>
              {product.ratingAvg.toFixed(1)} ·{" "}
              {product.ratingCount.toLocaleString("en-IN")} reviews
            </span>
          </div>
        ) : (
          <div className={styles.ratingRow}>
            <span aria-hidden="true">✦</span>
            <span>New arrival · Pure bamboo-less</span>
          </div>
        )}

        {product.variants.length > 1 ? (
          <div className={styles.variantRow} role="group" aria-label="Pack size">
            {product.variants.map((variant, idx) => (
              <button
                key={variant.id}
                type="button"
                className={clsx(
                  styles.variantBtn,
                  idx === selectedVariantIdx && styles.variantBtnActive,
                )}
                aria-pressed={idx === selectedVariantIdx}
                onClick={() => setSelectedVariantIdx(idx)}
              >
                {variant.title}
              </button>
            ))}
          </div>
        ) : (
          <div className={styles.variantRow}>
            <span className={clsx(styles.variantBtn, styles.variantBtnActive)}>
              {activeVariant.title}
            </span>
          </div>
        )}

        <div className={styles.footer}>
          <div className={styles.priceBlock}>
            <span className={styles.price}>{formatInr(activeVariant.price)}</span>
            {activeVariant.compareAtPrice &&
            activeVariant.compareAtPrice > activeVariant.price ? (
              <s className={styles.compareAt}>
                {formatInr(activeVariant.compareAtPrice)}
              </s>
            ) : null}
          </div>

          <button
            type="button"
            className={styles.addBtn}
            disabled={isOutOfStock}
            onClick={() =>
              addToCart({
                id: activeVariant.id,
                productId: product.id,
                slug: product.slug,
                title: product.name,
                variantTitle: activeVariant.title,
                price: activeVariant.price,
                image: product.primaryImage,
              })
            }
          >
            {isOutOfStock ? "Out of stock" : "+ Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
