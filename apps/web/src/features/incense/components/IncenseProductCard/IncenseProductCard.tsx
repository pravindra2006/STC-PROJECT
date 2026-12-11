import clsx from "clsx";
import { useEffect, useRef, useState, type RefObject } from "react";
import { StoreLink } from "@/features/storefront";
import type { IncensePackVariant, IncenseProduct, ScentName } from "../../types";
import styles from "./IncenseProductCard.module.css";

interface BoxSelectionProps {
  count: number;
  disabled?: boolean;
  onAddToBox: (product: IncenseProduct) => void;
}

interface IncenseProductCardProps {
  product: IncenseProduct;
  eager?: boolean;
  priority?: boolean;
  hidden?: boolean;
  highlighted?: boolean;
  className?: string;
  boxSelection?: BoxSelectionProps;
  articleRef?: (el: HTMLElement | null) => void;
  firstAtcRef?: RefObject<HTMLButtonElement | null>;
  onOpenReviews: (scent: ScentName) => void;
  onOpenSeeWhy: (product: IncenseProduct, pack: IncensePackVariant) => void;
  onOpenBoxBuilder?: (scent: ScentName) => void;
  onAddToCart: (product: IncenseProduct, pack: IncensePackVariant) => void;
}

export function IncenseProductCard({
  product,
  eager = false,
  priority = false,
  hidden = false,
  highlighted = false,
  className,
  boxSelection,
  articleRef,
  firstAtcRef,
  onOpenReviews,
  onOpenSeeWhy,
  onOpenBoxBuilder,
  onAddToCart,
}: IncenseProductCardProps) {
  const defaultPack =
    product.packs.find((p) => p.quantity >= 100) ??
    product.packs[product.packs.length - 1] ??
    product.packs[0];
  const [selectedQty, setSelectedQty] = useState<number>(defaultPack?.quantity ?? 100);
  const [showingNotes, setShowingNotes] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);

  const swRef = useRef<HTMLDivElement>(null);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const selectedPack =
    product.packs.find((p) => p.quantity === selectedQty) ?? defaultPack ?? product.packs[0];
  const pricePerStick = boxSelection
    ? "3.66"
    : selectedPack
      ? (Math.round((selectedPack.price / selectedPack.quantity) * 100 + 1e-6) / 100).toFixed(2)
      : "0.00";
  const isLargePack = (selectedPack?.quantity ?? 0) >= 100;

  if (!selectedPack) return null;

  const handleToggleNotes = () => {
    const sw = swRef.current;
    if (!sw) return;
    const nextLeft = sw.scrollLeft > sw.clientWidth / 2 ? 0 : sw.clientWidth;
    sw.scrollTo({ left: nextLeft, behavior: "smooth" });
  };

  const handleGalleryScroll = () => {
    const sw = swRef.current;
    if (!sw) return;
    const nextShowingNotes = sw.scrollLeft > sw.clientWidth / 2;
    if (nextShowingNotes !== showingNotes) {
      setShowingNotes(nextShowingNotes);
    }
  };

  const handleMouseEnterMedia = () => {
    if (
      window.matchMedia(
        "(hover: hover) and (min-width: 750px) and (max-width: 989px)",
      ).matches
    ) {
      const sw = swRef.current;
      if (sw && sw.children.length > 1) {
        sw.scrollTo({ left: sw.clientWidth, behavior: "smooth" });
      }
    }
  };

  const handleMouseLeaveMedia = () => {
    if (
      window.matchMedia(
        "(hover: hover) and (min-width: 750px) and (max-width: 989px)",
      ).matches
    ) {
      const sw = swRef.current;
      if (sw && sw.children.length > 1) {
        sw.scrollTo({ left: 0, behavior: "smooth" });
      }
    }
  };

  const handleAddClick = () => {
    if (boxSelection) {
      boxSelection.onAddToBox(product);
      return;
    }
    onAddToCart(product, selectedPack);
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
      data-incense-name={product.name}
      className={clsx(
        styles.card,
        showingNotes && styles.notesActive,
        hidden && styles.filteredOut,
        highlighted && styles.highlighted,
        boxSelection && styles.boxCard,
        boxSelection && boxSelection.count > 0 && styles.inBox,
        className,
      )}
    >
      <StoreLink
        className={styles.mediaLink}
        href={selectedPack.href}
        tabIndex={-1}
        aria-hidden="true"
        onMouseEnter={handleMouseEnterMedia}
        onMouseLeave={handleMouseLeaveMedia}
      >
        <div ref={swRef} className={styles.swipeTrack} onScroll={handleGalleryScroll}>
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
          <div className={styles.notesSlide}>
            <img
              src={product.notesImage}
              alt=""
              width={560}
              height={560}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 750px) 290px, 45vw"
            />
            <p>{product.notesTagline}</p>
            <dl>
              {product.notesLayers.map((layer) => (
                <div key={layer.label} style={{ top: layer.topPercent }}>
                  <dt>{layer.label}</dt>
                  <dd>{layer.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className={styles.slideDots} aria-hidden="true">
          <i />
          <i />
        </div>
      </StoreLink>

      {product.tag ? (
        <div className={clsx(styles.tag, product.isDesktopHiddenTag && styles.tagDesktopHidden)}>
          {product.tag}
        </div>
      ) : null}

      <div className={styles.body}>
        <div className={styles.titleRow}>
          <h3>
            <StoreLink href={selectedPack.href}>{product.name}</StoreLink>
          </h3>
        </div>

        <StoreLink
          className={styles.viewDetails}
          href={selectedPack.href}
          aria-label={`View details, ${product.name}`}
        >
          View details ›
        </StoreLink>

        <p className={styles.lead}>{product.description}</p>

        <div className={styles.ratingRow}>
          <a
            className={styles.ratingLink}
            href="#reviews"
            aria-label={`★ ${product.reviewsLabel} of ${product.name}`}
            onClick={(e) => {
              e.preventDefault();
              onOpenReviews(product.name);
            }}
          >
            <i>★</i> {product.reviewsLabel}
          </a>
          <button
            type="button"
            className={styles.notesToggle}
            aria-label="Smell notes"
            onClick={handleToggleNotes}
          >
            {showingNotes ? "Pack" : "Notes"}
          </button>
        </div>

        <div className={styles.priceRow}>
          <span>₹{pricePerStick} a stick</span>
          <button
            type="button"
            className={styles.whyBtn}
            aria-label={`See why, ${product.name}`}
            onClick={() => onOpenSeeWhy(product, selectedPack)}
          >
            See why
          </button>
        </div>

        {!boxSelection ? (
          <div className={styles.packGroup} role="group" aria-label="Sticks in pack">
            {product.packs.map((pack) => {
              const pressed = selectedQty === pack.quantity;
              return (
                <button
                  key={pack.handle || pack.quantity}
                  type="button"
                  className={clsx(
                    styles.packBtn,
                    pack.quantity >= 100 && styles.packBtnWide,
                    pressed && styles.packBtnActive,
                  )}
                  aria-pressed={pressed}
                  aria-label={pack.ariaLabel}
                  onClick={() => setSelectedQty(pack.quantity)}
                >
                  {pack.label}
                </button>
              );
            })}
          </div>
        ) : null}

        <button
          ref={firstAtcRef}
          type="button"
          className={styles.atcBtn}
          aria-label={
            boxSelection
              ? `Add ${product.name} to box`
              : `Add ${product.name} to cart`
          }
          onClick={handleAddClick}
        >
          {boxSelection ? (
            <>
              <span>{boxSelection.count > 0 ? "✓ Added" : "Add to box"}</span>
              <b>{boxSelection.count > 0 ? `× ${boxSelection.count}` : "+"}</b>
            </>
          ) : (
            <>
              <span>{addedFlash ? "Added" : "Add to cart"}</span>
              <b>
                <s>₹{selectedPack.compareAtPrice}</s>
                <em>₹{selectedPack.price}</em>
              </b>
            </>
          )}
        </button>

        {boxSelection ? (
          <p className={styles.freeStand}>100 sticks</p>
        ) : (
          <>
            <p className={clsx(styles.freeStand, !isLargePack && styles.hiddenKeepSpace)}>
              With a free ceramic stand
            </p>

            {onOpenBoxBuilder ? (
              <StoreLink
                className={clsx(styles.boxNudge, !isLargePack && styles.hiddenKeepSpace)}
                href={`/collections/incense-sticks#add=${encodeURIComponent(product.name)}`}
                aria-label={`Start a box of 3 with ${product.name}, ₹1,099 and free attar`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenBoxBuilder(product.name);
                }}
              >
                <b>Any 3 for ₹1,099</b>
                <small>+ free attar spray</small>
              </StoreLink>
            ) : null}
          </>
        )}
      </div>
    </article>
  );
}
