import clsx from "clsx";
import type { IncenseProduct } from "@/features/incense";
import { OFFER_BOX_CONFIG } from "../../data/offers";
import styles from "./OffersTray.module.css";

interface OffersTrayProps {
  picks: readonly IncenseProduct[];
  message: string;
  onRemoveAt: (index: number) => void;
  onEmptySlotClick: () => void;
  onPrimaryAction: () => void;
}

export function OffersTray({
  picks,
  message,
  onRemoveAt,
  onEmptySlotClick,
  onPrimaryAction,
}: OffersTrayProps) {
  const remaining = Math.max(0, OFFER_BOX_CONFIG.requiredSlots - picks.length);
  const isFull = remaining === 0;
  const pct = (picks.length / OFFER_BOX_CONFIG.requiredSlots) * 100;

  return (
    <aside
      className={clsx(styles.tray, isFull && styles.fullMobileHide)}
      aria-label="Your combo box"
    >
      {message ? (
        <p className={styles.msg} role="status">
          {message}
        </p>
      ) : null}

      <p className={styles.status}>
        {isFull ? (
          <>
            <b>Your free attar spray is in.</b> Next: review in cart
          </>
        ) : (
          <>
            <b>
              {remaining}
              {remaining === OFFER_BOX_CONFIG.requiredSlots ? " scents" : " more"}
            </b>{" "}
            to get your free attar spray
          </>
        )}
      </p>

      <div className={styles.progress} aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>

      <div className={styles.row}>
        <div className={styles.slots}>
          {[0, 1, 2].map((slotIdx) => {
            const item = picks[slotIdx];
            if (!item) {
              return (
                <button
                  key={slotIdx}
                  type="button"
                  className={styles.slot}
                  aria-label={`Choose scent ${slotIdx + 1}`}
                  onClick={onEmptySlotClick}
                >
                  +
                </button>
              );
            }
            return (
              <span key={`${item.name}-${slotIdx}`} className={clsx(styles.slot, styles.slotFilled)}>
                <img src={item.image} alt={item.name} width={74} height={74} />
                <button
                  type="button"
                  className={styles.removeBtn}
                  aria-label={`Remove ${item.name}`}
                  onClick={() => onRemoveAt(slotIdx)}
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>

        <i className={styles.plus} aria-hidden="true">
          +
        </i>

        <span className={styles.gift}>
          <img
            src={OFFER_BOX_CONFIG.freeAttarImage}
            alt="Free attar spray"
            width={66}
            height={66}
            loading="lazy"
            decoding="async"
          />
          <em>Free</em>
        </span>

        <span className={styles.gift}>
          <img
            src={OFFER_BOX_CONFIG.freeStandsImage}
            alt="Free 2 ceramic stands"
            width={66}
            height={66}
            loading="lazy"
            decoding="async"
          />
          <em>Free</em>
        </span>

        <button
          type="button"
          className={clsx(styles.cta, !isFull && styles.ctaOff)}
          onClick={onPrimaryAction}
        >
          {isFull
            ? `Add box, ₹${OFFER_BOX_CONFIG.price.toLocaleString("en-IN")}`
            : `Pick ${remaining}${remaining === OFFER_BOX_CONFIG.requiredSlots ? "" : " more"}`}
        </button>
      </div>
    </aside>
  );
}
