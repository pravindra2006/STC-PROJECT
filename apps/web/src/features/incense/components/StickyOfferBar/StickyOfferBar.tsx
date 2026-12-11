import clsx from "clsx";
import { APP_LOCALE } from "@repo/shared";
import { useUiStore } from "@/stores/ui.store";
import styles from "./StickyOfferBar.module.css";

interface StickyOfferBarProps {
  visible: boolean;
  offerPrice?: number;
  requiredSlots?: number;
  idleTitle?: string;
  idleSubtitle?: string;
  idleCtaLabel?: string;
  onChooseBox: () => void;
}

export function StickyOfferBar({
  visible,
  offerPrice = 1099,
  requiredSlots = 3,
  idleTitle = "Any 3 packs ₹1,099",
  idleSubtitle = "+ a free attar spray + 2 free stands",
  idleCtaLabel = "Choose my 3",
  onChooseBox,
}: StickyOfferBarProps) {
  const cartItems = useUiStore((s) => s.cartItems);
  const openCart = useUiStore((s) => s.openCart);

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const hasRefill = cartItems.some((item) => Boolean(item.refillScent));
  const showBar = visible || totalCount > 0;

  return (
    <div className={clsx(styles.bar, !showBar && styles.hidden)}>
      {totalCount > 0 ? (
        <>
          <span>
            {totalCount} {totalCount > 1 ? "items" : "item"} · ₹
            {totalPrice.toLocaleString(APP_LOCALE)}
            <br />
            {hasRefill ? (
              <button type="button" className={styles.inlineLink} onClick={onChooseBox}>
                Any {requiredSlots} packs: ₹{offerPrice.toLocaleString(APP_LOCALE)} box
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
          <button type="button" className={styles.cta} onClick={onChooseBox}>
            {idleCtaLabel}
          </button>
        </>
      )}
    </div>
  );
}
