import clsx from "clsx";
import { Fragment, useEffect, useRef, useState, type RefObject } from "react";
import { APP_LOCALE } from "@repo/shared";
import { StoreLink } from "@/features/storefront";
import type { SgcProduct, SgcVariant } from "../../types";
import styles from "./SgcProductCard.module.css";

interface SgcProductCardProps {
  product: SgcProduct;
  eager?: boolean;
  priority?: boolean;
  hidden?: boolean;
  highlighted?: boolean;
  wideDesktop?: boolean;
  previewMode?: boolean;
  className?: string;
  articleRef?: (el: HTMLElement | null) => void;
  firstAtcRef?: RefObject<HTMLButtonElement | null>;
  onOpenReviews?: (productName: string) => void;
  onOpenSeeWhy?: (product: SgcProduct, variant: SgcVariant) => void;
  onAddToCart?: (product: SgcProduct, variant: SgcVariant) => void;
}

export function SgcProductCard({
  product,
  eager = false,
  priority = false,
  hidden = false,
  highlighted = false,
  wideDesktop = false,
  previewMode = false,
  className,
  articleRef,
  firstAtcRef,
  onOpenReviews,
  onOpenSeeWhy,
  onAddToCart,
}: SgcProductCardProps) {
  const defaultIdx = Math.max(
    0,
    product.variants.findIndex((v) => v.defaultSelected),
  );
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);
  const [showingSecond, setShowingSecond] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);

  const swRef = useRef<HTMLDivElement>(null);
  const flashTimerRef = useRef<number | null>(null);

  const selectedVariant = product.variants[selectedIdx] ?? product.variants[0];

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  if (!selectedVariant) return null;

  const hasSecondSlide = Boolean(product.secondSlideImage || product.notesOverlay);
  const hasMultipleVariants = product.variants.length > 1;
  const priceStr = `₹${selectedVariant.price.toLocaleString(APP_LOCALE)}`;
  const strikeStr = selectedVariant.compareAtPrice
    ? `₹${selectedVariant.compareAtPrice.toLocaleString(APP_LOCALE)}`
    : null;
  const descLines = selectedVariant.description.split("\n");

  const handleToggleSecond = () => {
    const sw = swRef.current;
    if (!sw) return;
    sw.scrollTo({
      left: sw.scrollLeft > 9 ? 0 : sw.clientWidth,
      behavior: "smooth",
    });
  };

  const handleGalleryScroll = () => {
    const sw = swRef.current;
    if (!sw) return;
    setShowingSecond(sw.scrollLeft > sw.clientWidth / 2);
  };

  const handleAddClick = () => {
    onAddToCart?.(product, selectedVariant);
    setAddedFlash(true);
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setAddedFlash(false);
    }, 1200);
  };

  return (
    <article
      ref={articleRef}
      className={clsx(
        styles.card,
        showingSecond && styles.secondActive,
        hidden && styles.filteredOut,
        highlighted && styles.highlighted,
        wideDesktop && product.isWide && styles.wideCard,
        product.isWide && styles.wideMobileCard,
        className,
      )}
    >
      <StoreLink
        className={styles.mediaLink}
        href={selectedVariant.href}
        tabIndex={-1}
        aria-hidden="true"
        onClick={previewMode ? (e) => e.preventDefault() : undefined}
      >
        <div
          ref={swRef}
          className={styles.swipeTrack}
          onScroll={hasSecondSlide ? handleGalleryScroll : undefined}
        >
          <img
            src={product.image}
            alt={product.imageAlt}
            width={560}
            height={560}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            decoding="async"
            sizes="(min-width: 750px) 290px, 45vw"
          />
          {product.secondSlideImage ? (
            <img
              src={product.secondSlideImage}
              alt={product.secondSlideAlt ?? ""}
              width={560}
              height={560}
              loading="lazy"
              decoding="async"
              className={styles.standSlide}
              sizes="(min-width: 750px) 290px, 45vw"
            />
          ) : null}
          {product.notesOverlay ? (
            <div
              className={clsx(
                styles.notesSlide,
                !product.notesOverlay.image && styles.notesSlideCompact,
              )}
            >
              {product.notesOverlay.image ? (
                <img
                  src={product.notesOverlay.image}
                  alt=""
                  width={560}
                  height={560}
                  loading="lazy"
                  decoding="async"
                />
              ) : null}
              {product.notesOverlay.tagline ? (
                <p>{product.notesOverlay.tagline}</p>
              ) : null}
              <dl>
                {product.notesOverlay.layers.map((layer) => (
                  <div key={layer.label}>
                    <dt>{layer.label}</dt>
                    <dd>
                      {layer.value.split("\n").map((line, i) => (
                        <Fragment key={line}>
                          {i > 0 ? <br /> : null}
                          {line}
                        </Fragment>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>

        {hasSecondSlide ? (
          <div className={styles.slideDots} aria-hidden="true">
            <i />
            <i />
          </div>
        ) : null}
      </StoreLink>

      {product.tag ? (
        <div
          className={clsx(
            styles.tag,
            product.isDesktopHiddenTag && styles.tagDesktopHidden,
          )}
        >
          {product.tag}
        </div>
      ) : null}

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3>
            <StoreLink
              href={selectedVariant.href}
              onClick={previewMode ? (e) => e.preventDefault() : undefined}
            >
              {product.name}
            </StoreLink>
          </h3>
        </div>

        <StoreLink
          className={styles.viewDetails}
          href={selectedVariant.href}
          aria-label={`View details, ${product.name}`}
          onClick={previewMode ? (e) => e.preventDefault() : undefined}
        >
          View details ›
        </StoreLink>

        <p className={styles.lead}>
          {descLines.map((line, i) => (
            <Fragment key={line}>
              {i > 0 ? <br /> : null}
              {line}
            </Fragment>
          ))}
        </p>

        <div className={styles.ratingRow}>
          {product.reviewsLabel ? (
            <a
              className={styles.ratingLink}
              href="#reviews"
              aria-label={product.ratingAriaLabel}
              onClick={(e) => {
                e.preventDefault();
                onOpenReviews?.(product.name);
              }}
            >
              <i>★</i> {product.reviewsLabel}
            </a>
          ) : (
            <span />
          )}
          {hasSecondSlide ? (
            <button
              type="button"
              className={styles.notesToggle}
              onClick={handleToggleSecond}
            >
              {showingSecond ? "Pack" : (product.secondSlideLabel ?? "Stand")}
            </button>
          ) : null}
        </div>

        <div className={styles.priceRow}>
          <span>{selectedVariant.pricePerUnit}</span>
          <button
            type="button"
            className={styles.whyBtn}
            aria-label={`See why, ${product.name}`}
            onClick={() => onOpenSeeWhy?.(product, selectedVariant)}
          >
            See why
          </button>
        </div>

        {product.packSummaryLabel ? (
          <div className={styles.packSummary}>
            <span>{product.packSummaryLabel}</span>
            {product.packSummaryStrike ? (
              <s>₹{product.packSummaryStrike.toLocaleString(APP_LOCALE)}</s>
            ) : null}
          </div>
        ) : null}

        {hasMultipleVariants ? (
          <div className={styles.packGroup} role="group" aria-label="Pack size">
            {product.variants.map((variant, idx) => {
              const pressed = selectedIdx === idx;
              return (
                <button
                  key={variant.id}
                  type="button"
                  className={clsx(styles.packBtn, pressed && styles.packBtnActive)}
                  aria-pressed={pressed}
                  onClick={() => setSelectedIdx(idx)}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        ) : null}

        <button
          ref={firstAtcRef}
          type="button"
          className={styles.atcBtn}
          aria-label={`Add ${product.name} to cart`}
          onClick={handleAddClick}
        >
          <span>{addedFlash ? "Added" : "Add to cart"}</span>
          <b>
            {strikeStr ? <s>{strikeStr}</s> : null}
            <em>{priceStr}</em>
          </b>
        </button>

        {selectedVariant.freeNote ? (
          <p className={styles.freeNote}>{selectedVariant.freeNote}</p>
        ) : null}

        {product.boxNudge ? (
          <StoreLink
            className={styles.boxNudge}
            href={product.boxNudge.href}
            aria-label={product.boxNudge.ariaLabel}
            onClick={previewMode ? (e) => e.preventDefault() : undefined}
          >
            <b>{product.boxNudge.title}</b>
            <small>{product.boxNudge.subtitle}</small>
          </StoreLink>
        ) : null}
      </div>
    </article>
  );
}
