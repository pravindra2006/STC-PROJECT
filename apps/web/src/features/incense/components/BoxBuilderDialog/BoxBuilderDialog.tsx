import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import type { IncenseBoxDialogConfig, IncenseProduct, ScentName } from "../../types";
import styles from "./BoxBuilderDialog.module.css";

interface BoxBuilderDialogProps {
  isOpen: boolean;
  products: readonly IncenseProduct[];
  boxConfig: IncenseBoxDialogConfig;
  picked: ScentName[];
  initialMessage?: string;
  onPickedChange: (next: ScentName[]) => void;
  onClose: () => void;
  onAddBoxToCart: (scents: readonly ScentName[]) => void;
  onOpenCart: () => void;
}

export function BoxBuilderDialog({
  isOpen,
  products,
  boxConfig,
  picked,
  initialMessage = "",
  onPickedChange,
  onClose,
  onAddBoxToCart,
  onOpenCart,
}: BoxBuilderDialogProps) {
  const [message, setMessage] = useState(initialMessage);
  const [addedToCart, setAddedToCart] = useState(false);
  const [highlightTiles, setHighlightTiles] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  const hlTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    if (tilesRef.current) tilesRef.current.scrollTop = 0;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      if (hlTimerRef.current !== null) window.clearTimeout(hlTimerRef.current);
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const requiredSlots = Math.max(1, boxConfig.requiredSlots);
  const count = picked.length;
  const remaining = Math.max(0, requiredSlots - count);
  const lastScent = count > 0 ? picked[count - 1] : null;

  let lidTitle = `Pick any ${requiredSlots} scents`;
  let lidSub = "The attar is free";
  if (addedToCart) {
    lidTitle = "Your box is in the cart";
    lidSub = "with your free attar";
  } else if (count > 0 && remaining > 0) {
    lidTitle = `Pick ${remaining} more`;
    lidSub = `${lastScent} is in. The attar is free`;
  } else if (count >= requiredSlots) {
    lidTitle = `Your ${requiredSlots} scents are in`;
    lidSub = "Your free attar is in too";
  }

  const triggerHint = (text: string) => {
    setMessage(text);
    setHighlightTiles(false);
    if (hlTimerRef.current !== null) window.clearTimeout(hlTimerRef.current);
    window.requestAnimationFrame(() => {
      setHighlightTiles(true);
      hlTimerRef.current = window.setTimeout(() => setHighlightTiles(false), 1600);
    });
  };

  const handleToggleScent = (scent: ScentName) => {
    setAddedToCart(false);
    const existingIdx = picked.indexOf(scent);
    if (existingIdx >= 0) {
      onPickedChange(picked.filter((_, idx) => idx !== existingIdx));
      setMessage("");
      return;
    }
    if (picked.length >= requiredSlots) {
      setMessage("Your box is full. Tap a pack in the box to swap it.");
      return;
    }
    setMessage("");
    onPickedChange([...picked, scent]);
  };

  const handleSlotClick = (slotIndex: number) => {
    const scentInSlot = picked[slotIndex];
    if (scentInSlot) {
      setAddedToCart(false);
      setMessage("");
      onPickedChange(picked.filter((_, idx) => idx !== slotIndex));
    } else {
      triggerHint("Tap a scent to fill this space.");
    }
  };

  const handleCtaClick = () => {
    if (addedToCart) {
      onClose();
      onOpenCart();
      return;
    }
    if (picked.length < requiredSlots) {
      triggerHint(`Tap ${remaining}${picked.length > 0 ? " more." : " scents."}`);
      return;
    }
    onAddBoxToCart(picked);
    onPickedChange([]);
    setAddedToCart(true);
  };

  const productByName = (name: ScentName) => products.find((p) => p.name === name);

  return (
    <div className={styles.overlay}>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <section
        id="bxs"
        className={clsx(styles.dialog, count === requiredSlots && styles.isDone)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bxh"
      >
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          aria-label="Close"
          onClick={onClose}
        >
          ×
        </button>

        <div className={styles.stage}>
          <div className={styles.box}>
            <div className={styles.lid}>
              <h2 id="bxh">{lidTitle}</h2>
              <p className={styles.subtitle}>{lidSub}</p>
            </div>

            <div className={styles.well}>
              {Array.from({ length: requiredSlots }).map((_, slotIdx) => {
                const slotScent = picked[slotIdx];
                const slotProduct = slotScent ? productByName(slotScent) : undefined;
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    className={styles.slot}
                    aria-label={
                      slotScent ? `Remove ${slotScent}` : `Space ${slotIdx + 1}, empty`
                    }
                    onClick={() => handleSlotClick(slotIdx)}
                  >
                    {slotProduct ? (
                      <>
                        <img
                          className={styles.slotPack}
                          src={slotProduct.image}
                          alt={slotProduct.name}
                          width={104}
                          height={199}
                        />
                        <u>×</u>
                      </>
                    ) : (
                      <i className={styles.ghost} />
                    )}
                  </button>
                );
              })}

              <div className={styles.gift}>
                <img
                  className={styles.bottle}
                  src={boxConfig.freeAttarImage}
                  alt={boxConfig.freeAttarAlt}
                  width={80}
                  height={140}
                />
              </div>

              <div className={styles.stands}>
                <img
                  className={styles.standImg}
                  src={boxConfig.freeStandsImage}
                  alt=""
                  width={48}
                  height={48}
                />
                <img
                  className={clsx(styles.standImg, styles.standImgSecond)}
                  src={boxConfig.freeStandsImage}
                  alt=""
                  width={48}
                  height={48}
                />
              </div>
            </div>

            <div className={styles.front}>
              {Array.from({ length: requiredSlots }).map((_, slotIdx) => {
                const slotScent = picked[slotIdx];
                return (
                  <span
                    key={slotIdx}
                    className={clsx(styles.frontName, slotScent && styles.frontNameOn)}
                  >
                    {slotScent ?? `Scent ${slotIdx + 1}`}
                  </span>
                );
              })}
              <span className={clsx(styles.freeLabel, styles.freeAttar)}>
                <b>Free</b>
                {boxConfig.freeAttarLabel}
              </span>
              <span className={clsx(styles.freeLabel, styles.freeStands)}>
                <b>Free</b>
                {boxConfig.freeStandsLabel}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.side}>
          <div
            ref={tilesRef}
            className={clsx(styles.tiles, highlightTiles && styles.tilesHighlight)}
          >
            {products.map((product) => {
              const selectedQty = picked.filter((n) => n === product.name).length;
              const isSelected = selectedQty > 0;
              return (
                <button
                  key={product.id}
                  type="button"
                  className={clsx(styles.tile, isSelected && styles.tileOn)}
                  aria-pressed={isSelected}
                  onClick={() => handleToggleScent(product.name)}
                >
                  <img
                    className={styles.tilePack}
                    src={product.image}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                  />
                  <b>{product.name}</b>
                  {isSelected ? <em>{selectedQty > 1 ? `×${selectedQty}` : "✓"}</em> : null}
                </button>
              );
            })}
          </div>

          <p className={styles.msg} role="status">
            {message}
          </p>

          <div className={styles.foot}>
            <p>
              <b>₹{boxConfig.offerPrice.toLocaleString("en-IN")}</b>
              <span>{boxConfig.unitPriceText}</span>
            </p>
            <button
              type="button"
              className={clsx(
                styles.cta,
                remaining > 0 && !addedToCart && styles.ctaOff,
              )}
              onClick={handleCtaClick}
            >
              {addedToCart
                ? "View cart"
                : count === 0
                  ? `Pick ${requiredSlots} scents`
                  : remaining > 0
                    ? `Pick ${remaining} more`
                    : "Add box to cart"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
