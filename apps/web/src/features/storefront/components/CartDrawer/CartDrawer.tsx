import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatInr, getDeliveryEstimate } from "@repo/shared";
import { ModalDialog, ModalDialogClose } from "@/components/ui/ModalDialog";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { useStorefrontShell } from "../../api";
import {
  ArrowRightIcon,
  BoxIcon,
  HouseIcon,
  IndiaFlagIcon,
  LockIcon,
  SwapIcon,
  TrashIcon,
  TruckIcon,
  WhatsAppIcon,
} from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./CartDrawer.module.css";

export function CartDrawer() {
  const isCartOpen = useUiStore((s) => s.isCartOpen);
  const closeCart = useUiStore((s) => s.closeCart);
  const cartItems = useUiStore((s) => s.cartItems);
  const lastAddedId = useUiStore((s) => s.lastAddedId);
  const clearLastAdded = useUiStore((s) => s.clearLastAdded);
  const addToCart = useUiStore((s) => s.addToCart);
  const updateCartQuantity = useUiStore((s) => s.updateCartQuantity);
  const removeCartItem = useUiStore((s) => s.removeCartItem);
  const selectedBoxScents = useUiStore((s) => s.selectedBoxScents);
  const toggleBoxScent = useUiStore((s) => s.toggleBoxScent);

  const [checkoutNotice, setCheckoutNotice] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const { data: shell } = useStorefrontShell();

  const settings = shell?.settings;
  const deliveryDates = useMemo(
    () =>
      getDeliveryEstimate(
        settings?.minDispatchDays ?? 3,
        settings?.maxDispatchDays ?? 4,
      ),
    [settings?.minDispatchDays, settings?.maxDispatchDays],
  );

  const handleClose = () => {
    setCheckoutNotice(false);
    closeCart();
  };

  useEffect(() => {
    if (!isCartOpen) return;
    const t = window.setTimeout(() => closeBtnRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [isCartOpen]);

  useEffect(() => {
    if (!lastAddedId) return;
    const t = window.setTimeout(clearLastAdded, 2500);
    return () => window.clearTimeout(t);
  }, [lastAddedId, clearLastAdded]);

  if (!isCartOpen) return null;

  const emptySection = shell?.cartEmptySection ?? null;
  const emptyHeroUrl = emptySection?.desktopImageUrl
    ? resolveDisplayMediaUrl(emptySection.desktopImageUrl, "sections", emptySection.id)
    : "";
  const emptyPrimaryCta = emptySection?.buttons[0] ?? null;
  const emptySecondaryCta = emptySection?.buttons[1] ?? null;
  const whatsappUrl = settings?.whatsappUrl ?? "";
  const refillScentOptions = shell?.refillScents ?? [];

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalMrp = cartItems.reduce(
    (sum, item) =>
      sum + Math.max(item.compareAtPrice ?? item.price, item.price) * item.quantity,
    0,
  );
  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalSavings = Math.max(0, totalMrp - totalPrice);

  // Any-3 refill nudge when 1–2 single refill packs are in cart
  const refillLines = cartItems.filter((i) => Boolean(i.refillScent));
  const refillQty = refillLines.reduce((s, i) => s + i.quantity, 0);
  const haveScents = refillLines
    .map((i) => i.refillScent)
    .filter((s): s is string => Boolean(s));
  const showAny3Nudge = haveScents.length > 0 && refillQty <= 2;
  const neededForBox = Math.max(0, 3 - haveScents.length);
  const availableScentOptions = refillScentOptions
    .filter((opt) => !haveScents.includes(opt.name))
    .slice(0, 6);
  const activeBoxPicks = selectedBoxScents.slice(0, neededForBox);
  const leftToPick = Math.max(0, neededForBox - activeBoxPicks.length);

  const slotImages: string[] = [...refillLines.map((i) => i.image)];

  const railItems = (shell?.cartCrossSells ?? [])
    .map((p) => {
      const defVar = p.variants.find((v) => v.isDefault) ?? p.variants[0];
      return {
        id: defVar?.id ?? p.id,
        title: p.name,
        subtitle: defVar?.label ?? p.shortDescription,
        price: defVar?.price ?? p.price,
        compareAtPrice: defVar?.compareAtPrice ?? p.compareAtPrice ?? undefined,
        image: resolveDisplayMediaUrl(p.primaryImageUrl, "products", p.id),
        rating: p.rating > 0 ? p.rating.toFixed(1) : undefined,
        href: defVar?.href ?? p.href,
      };
    })
    .filter((candidate) => !cartItems.some((item) => item.id === candidate.id));

  return (
    <ModalDialog
      open={isCartOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
      title="Your cart"
      variant="custom"
      overlayClassName={styles.dim}
      contentClassName={styles.sheet}
    >
      <div className={styles.grab} aria-hidden="true" />
      <div className={styles.head}>
        <h2>Your cart</h2>
        <ModalDialogClose asChild>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            aria-label="Close"
          >
            ×
          </button>
        </ModalDialogClose>
      </div>

      <div className={styles.body}>
        {totalCount === 0 ? (
          <div className={styles.empty}>
            {emptyHeroUrl ? (
              <img
                src={emptyHeroUrl}
                alt={emptySection?.desktopImageAlt ?? emptySection?.title ?? ""}
                loading="lazy"
                width={320}
                height={240}
              />
            ) : null}
            {emptySection?.title ? <h4>{emptySection.title}</h4> : null}
            {emptySection?.subtitle ? <p>{emptySection.subtitle}</p> : null}
            {emptyPrimaryCta ? (
              <StoreLink
                className={styles.emptyCta}
                href={emptyPrimaryCta.href}
                onClick={handleClose}
              >
                {emptyPrimaryCta.label}
              </StoreLink>
            ) : null}
            {emptySecondaryCta ? (
              <StoreLink
                className={styles.emptySecondary}
                href={emptySecondaryCta.href}
                onClick={handleClose}
              >
                {emptySecondaryCta.label}
              </StoreLink>
            ) : null}
          </div>
        ) : (
            <>
              <section className={styles.delivery} aria-label="Delivery dates">
                <ol>
                  <li>
                    <span className={styles.deliveryIcon}>
                      <BoxIcon />
                    </span>
                    <b>Order today</b>
                    <em>{deliveryDates.today}</em>
                  </li>
                  <li>
                    <span className={styles.deliveryIcon}>
                      <TruckIcon />
                    </span>
                    <b>Ships</b>
                    <em>in 24 hours</em>
                  </li>
                  <li>
                    <span className={styles.deliveryIcon}>
                      <HouseIcon />
                    </span>
                    <b>Arrives</b>
                    <em>{deliveryDates.window}</em>
                  </li>
                </ol>
              </section>

              {cartItems.map((item) => (
                <div key={item.id} className={styles.line}>
                  <div className={styles.photo}>
                    <img src={item.image} alt="" loading="lazy" width={80} height={80} />
                    {item.rating ? (
                      <span className={styles.rating}>{item.rating}</span>
                    ) : null}
                  </div>
                  <div>
                    {lastAddedId === item.id ? (
                      <span className={styles.addedTag}>✓ Added</span>
                    ) : null}
                    <b className={styles.lineTitle}>{item.title}</b>
                    <span className={styles.lineSub}>{item.subtitle}</span>
                    <div className={styles.controls}>
                      <span className={styles.stepper}>
                        <button
                          type="button"
                          aria-label="One less"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="One more"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </span>
                      <button
                        type="button"
                        className={styles.removeBtn}
                        aria-label={`Remove ${item.title}`}
                        onClick={() => removeCartItem(item.id)}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                  <div className={styles.linePrice}>
                    {item.compareAtPrice && item.compareAtPrice > item.price ? (
                      <s>{formatInr(item.compareAtPrice * item.quantity)}</s>
                    ) : null}
                    {formatInr(item.price * item.quantity)}
                  </div>
                </div>
              ))}

              {showAny3Nudge ? (
                <details className={styles.any3}>
                  <summary>
                    <span className={styles.slots} aria-hidden="true">
                      {[0, 1, 2].map((slotIdx) => {
                        const img = slotImages[slotIdx];
                        return (
                          <i key={slotIdx} className={img ? styles.filled : undefined}>
                            {img ? <img src={img} alt="" /> : null}
                          </i>
                        );
                      })}
                    </span>
                    <span className={styles.nudgeText}>
                      <b>
                        {leftToPick > 0
                          ? `Add ${leftToPick} more → all 3 for ₹1,099`
                          : "Your 3 are ready: ₹1,099"}
                      </b>
                      <span>Free attar spray + 2 stands</span>
                    </span>
                    <i className={styles.caret} aria-hidden="true" />
                  </summary>
                  <div className={styles.any3Body}>
                    <p>
                      {leftToPick > 0
                        ? `Pick ${leftToPick} ${leftToPick > 1 ? "scents" : "scent"}`
                        : "Tap a scent to change it"}
                    </p>
                    <div className={styles.scentPicker}>
                      {availableScentOptions.map((opt) => {
                        const pressed = activeBoxPicks.includes(opt.name);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            className={styles.scentBtn}
                            aria-pressed={pressed}
                            onClick={() => toggleBoxScent(opt.name, neededForBox)}
                          >
                            {opt.name}
                          </button>
                        );
                      })}
                    </div>
                    <StoreLink
                      className={styles.makeBoxBtn}
                      href={`/collections/incense-sticks#add=${encodeURIComponent(
                        [...haveScents, ...activeBoxPicks].join(","),
                      )}`}
                      onClick={handleClose}
                    >
                      Make my box of 3
                      <ArrowRightIcon />
                    </StoreLink>
                  </div>
                </details>
              ) : null}

              {!showAny3Nudge && cartItems.length === 1 && railItems.length > 0 ? (
                <section className={styles.goesWell}>
                  <h4>Goes well with</h4>
                  {railItems.map((candidate) => (
                    <article key={candidate.id} className={styles.crossRow}>
                      <StoreLink
                        href={candidate.href}
                        onClick={handleClose}
                        style={{ display: "contents", color: "inherit", textDecoration: "none" }}
                      >
                        <img src={candidate.image} alt="" loading="lazy" />
                        <h5>
                          {candidate.title}
                          <small>
                            {candidate.subtitle} · {formatInr(candidate.price)}
                          </small>
                        </h5>
                      </StoreLink>
                      <button
                        type="button"
                        className={styles.crossAddBtn}
                        onClick={() => addToCart(candidate)}
                      >
                        + Add
                      </button>
                    </article>
                  ))}
                </section>
              ) : null}

              <div className={styles.helpLink}>
              {whatsappUrl ? (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  Questions? WhatsApp us
                </a>
              ) : null}
              </div>
            </>
          )}
        </div>

        <div className={styles.footer}>
          {totalCount === 0 ? (
            <div className={styles.trustBadges}>
              {(settings?.shipsInLabel || settings?.deliveryWindowLabel) ? (
                <span>
                  <TruckIcon />
                  {[settings.shipsInLabel, settings.deliveryWindowLabel]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              ) : null}
              {whatsappUrl ? (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  WhatsApp help
                </a>
              ) : null}
            </div>
          ) : (
            <>
              <div className={styles.totalRow}>
                <p>
                  Total
                  {totalSavings > 0 ? <em>You save {formatInr(totalSavings)}</em> : null}
                </p>
                <p>
                  {totalSavings > 0 ? <s>{formatInr(totalMrp)}</s> : null}
                  <b>{formatInr(totalPrice)}</b>
                </p>
              </div>
              <button
                type="button"
                className={styles.checkoutBtn}
                onClick={() => setCheckoutNotice(true)}
              >
                <LockIcon />
                Checkout
                <ArrowRightIcon />
              </button>
              {checkoutNotice ? (
                <p className={styles.checkoutNote} role="status">
                  Order bag ready ({totalCount} items · {formatInr(totalPrice)}). Online
                  checkout coming soon.
                </p>
              ) : null}
              {(settings?.prepaidShippingLabel || settings?.codShippingLabel) ? (
                <p className={styles.trustLine}>
                  {[settings.prepaidShippingLabel, settings.codShippingLabel]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ) : null}
              <div className={clsx(styles.trustBadges, styles.trustBadgesThree)}>
                {settings?.exchangeWindowHours ? (
                  <span>
                    <SwapIcon />
                    Exchange in {settings.exchangeWindowHours} hrs
                  </span>
                ) : null}
                {whatsappUrl ? (
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon />
                    WhatsApp help
                  </a>
                ) : null}
                <span>
                  <IndiaFlagIcon />
                  Made in India
                </span>
              </div>
            </>
          )}
        </div>
    </ModalDialog>
  );
}
