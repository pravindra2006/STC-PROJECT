import { useEffect, useState } from "react";
import { APP_LOCALE } from "@repo/shared";
import type { SgcProduct, SgcVariant } from "../../types";
import styles from "./SgcSeeWhyModal.module.css";

interface SgcSeeWhyModalProps {
  product: SgcProduct;
  variant: SgcVariant;
  upsellLabel?: string;
  hideUpsellForNames?: readonly string[];
  onClose: () => void;
  onAddToCart: (product: SgcProduct, variant: SgcVariant) => void;
  onUpsellAction?: () => void;
}

export function SgcSeeWhyModal({
  product,
  variant,
  upsellLabel,
  hideUpsellForNames,
  onClose,
  onAddToCart,
  onUpsellAction,
}: SgcSeeWhyModalProps) {
  const [closing, setClosing] = useState(false);

  const triggerClose = () => {
    setClosing(true);
    window.setTimeout(onClose, 180);
  };

  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setClosing(true);
        window.setTimeout(onClose, 180);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const priceFormatted = `₹${variant.price.toLocaleString(APP_LOCALE)}`;
  const hasStandNote = Boolean(
    variant.freeNote && /free|stand|pack/i.test(variant.freeNote),
  );
  const showStandIcon = Boolean(
    variant.freeNote && /stand/i.test(variant.freeNote),
  );
  const showUpsell =
    Boolean(upsellLabel && onUpsellAction) &&
    !(hideUpsellForNames ?? []).includes(product.name);

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sgc-why-title"
    >
      <div
        className={styles.backdrop}
        onClick={triggerClose}
        aria-hidden="true"
      />
      <div className={closing ? `${styles.dialog} ${styles.closing}` : styles.dialog}>
        <div className={styles.grab} aria-hidden="true" />
        <button
          type="button"
          className={styles.closeBtn}
          aria-label="Close"
          onClick={triggerClose}
        >
          ×
        </button>

        <div className={styles.header}>
          <h2 id="sgc-why-title">
            {product.name}, {variant.tooltipTitle}: {priceFormatted}
          </h2>
        </div>

        <section className={styles.body}>
          <p className={styles.lead}>{variant.whySummary}</p>

          {hasStandNote ? (
            <p className={styles.freeStandBanner}>
              {showStandIcon ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 20h16M7 20l2-6h6l2 6M12 10v4M12 7c.8-1 .8-2 0-3-.8 1-.8 2 0 3Z"
                  />
                </svg>
              ) : null}
              <span>
                <b>{variant.freeNote}</b>
              </span>
            </p>
          ) : null}
        </section>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.addBtn}
            onClick={() => {
              onAddToCart(product, variant);
              triggerClose();
            }}
          >
            Add {product.name}, {priceFormatted}
          </button>
          {showUpsell ? (
            <button
              type="button"
              className={styles.upsellBtn}
              onClick={() => {
                triggerClose();
                window.setTimeout(() => onUpsellAction?.(), 190);
              }}
            >
              {upsellLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
