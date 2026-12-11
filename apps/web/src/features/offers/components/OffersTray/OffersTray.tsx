import clsx from "clsx";
import { formatInr } from "@repo/shared";
import type { IncenseProduct } from "@/features/incense";
import styles from "./OffersTray.module.css";

export interface OffersTrayBoxConfig {
  requiredSlots: number;
  offerPrice?: number;
  freeAttarImage?: string;
  freeStandsImage?: string;
  freeAttarAlt?: string;
  freeStandsAlt?: string;
  ctaLabel?: string;
  headlineEmpty?: string | null;
  headlineComplete?: string | null;
}

interface OffersTrayProps {
  picks: readonly IncenseProduct[];
  message: string;
  onRemoveAt: (index: number) => void;
  onEmptySlotClick: () => void;
  onPrimaryAction: () => void;
  config?: OffersTrayBoxConfig;
  previewMode?: boolean;
}

export function OffersTray({
  picks,
  message,
  onRemoveAt,
  onEmptySlotClick,
  onPrimaryAction,
  config,
  previewMode = false,
}: OffersTrayProps) {
  const requiredSlots = Math.max(1, config?.requiredSlots ?? 3);
  const offerPrice = config?.offerPrice ?? 0;
  const freeAttarImg = config?.freeAttarImage ?? "";
  const freeStandsImg = config?.freeStandsImage ?? "";
  const remaining = Math.max(0, requiredSlots - picks.length);
  const isFull = remaining === 0;
  const pct = (picks.length / requiredSlots) * 100;

  return (
    <aside
      className={clsx(
        styles.tray,
        isFull && !previewMode && styles.fullMobileHide,
        previewMode && styles.previewTray,
      )}
      aria-label="Your combo box"
    >
      {message ? (
        <p className={styles.msg} role="status">
          {message}
        </p>
      ) : null}

      <p className={styles.status}>
        {isFull ? (
          <b>
            {config?.headlineComplete ||
              "Your free attar spray is in. Next: review in cart"}
          </b>
        ) : remaining === requiredSlots && config?.headlineEmpty ? (
          <b>{config.headlineEmpty}</b>
        ) : (
          <>
            <b>
              {remaining}
              {remaining === requiredSlots ? " scents" : " more"}
            </b>{" "}
            to get your free gift
          </>
        )}
      </p>

      <div className={styles.progress} aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>

      <div className={styles.row}>
        <div className={styles.slots}>
          {Array.from({ length: requiredSlots }).map((_, slotIdx) => {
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
              <span
                key={`${item.name}-${slotIdx}`}
                className={clsx(styles.slot, styles.slotFilled)}
              >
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

        {freeAttarImg ? (
          <span className={styles.gift}>
            <img
              src={freeAttarImg}
              alt={config?.freeAttarAlt ?? "Free gift"}
              width={66}
              height={66}
              loading="lazy"
              decoding="async"
            />
            <em>Free</em>
          </span>
        ) : null}

        {freeStandsImg ? (
          <span className={styles.gift}>
            <img
              src={freeStandsImg}
              alt={config?.freeStandsAlt ?? "Free stands"}
              width={66}
              height={66}
              loading="lazy"
              decoding="async"
            />
            <em>Free</em>
          </span>
        ) : null}

        <button
          type="button"
          className={clsx(styles.cta, !isFull && styles.ctaOff)}
          onClick={onPrimaryAction}
        >
          {isFull
            ? config?.ctaLabel || `Add box, ${formatInr(offerPrice)}`
            : `Pick ${remaining}${remaining === requiredSlots ? "" : " more"}`}
        </button>
      </div>
    </aside>
  );
}
