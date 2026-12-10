import clsx from "clsx";
import { APP_LOCALE } from "@repo/shared";
import { useUiStore } from "@/stores/ui.store";
import type { SgcStickyBarConfig } from "../../types";
import styles from "./SgcStickyBar.module.css";

interface SgcStickyBarProps {
  visible: boolean;
  config: SgcStickyBarConfig;
  onIdleAction: () => void;
}

export function SgcStickyBar({
  visible,
  config,
  onIdleAction,
}: SgcStickyBarProps) {
  const cartItems = useUiStore((s) => s.cartItems);
  const openCart = useUiStore((s) => s.openCart);

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const showBar = visible || totalCount > 0;

  return (
    <div className={clsx(styles.bar, !showBar && styles.hidden)}>
      {totalCount > 0 ? (
        <>
          <span>
            {totalCount} {totalCount > 1 ? "items" : "item"} · ₹
            {totalPrice.toLocaleString(APP_LOCALE)}
            <br />
            <small>Cash on delivery available</small>
          </span>
          <button type="button" className={styles.cta} onClick={openCart}>
            View cart
          </button>
        </>
      ) : (
        <>
          <span>
            {config.idleTitle}
            <br />
            <small>{config.idleSubtitle}</small>
          </span>
          <button type="button" className={styles.cta} onClick={onIdleAction}>
            {config.idleCtaLabel}
          </button>
        </>
      )}
    </div>
  );
}
