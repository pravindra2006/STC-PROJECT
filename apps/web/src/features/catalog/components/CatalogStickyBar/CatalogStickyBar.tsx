import clsx from "clsx";
import { formatInr } from "@repo/shared";
import { useUiStore } from "@/stores/ui.store";
import styles from "./CatalogStickyBar.module.css";

export interface CatalogStickyBarProps {
  visible: boolean;
  idleTitle: string;
  idleSubtitle: string;
  idleCtaLabel: string;
  onIdleAction: () => void;
  /** Optional override when cart contains qualifying items (e.g. Any-3 pack nudge). */
  cartSecondaryLabel?: string | null;
}

export function CatalogStickyBar({
  visible,
  idleTitle,
  idleSubtitle,
  idleCtaLabel,
  onIdleAction,
  cartSecondaryLabel,
}: CatalogStickyBarProps) {
  const cartItems = useUiStore((s) => s.cartItems);
  const openCart = useUiStore((s) => s.openCart);

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const showBar = visible || totalCount > 0;

  return (
    <div className={clsx(styles.bar, !showBar && styles.hidden)}>
      {totalCount > 0 ? (
        <>
          <span>
            {totalCount} {totalCount > 1 ? "items" : "item"} · {formatInr(totalPrice)}
            <br />
            {cartSecondaryLabel ? (
              <button type="button" className={styles.inlineLink} onClick={onIdleAction}>
                {cartSecondaryLabel}
              </button>
            ) : (
              <small>Cash on delivery available</small>
            )}
          </span>
          <button type="button" className={styles.cta} onClick={openCart}>
            View cart
          </button>
        </>
      ) : (
        <>
          <span>
            {idleTitle}
            <br />
            <small>{idleSubtitle}</small>
          </span>
          <button type="button" className={styles.cta} onClick={onIdleAction}>
            {idleCtaLabel}
          </button>
        </>
      )}
    </div>
  );
}
