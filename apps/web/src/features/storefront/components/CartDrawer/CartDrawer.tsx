import { useMemo } from "react";
import {
  evaluateCartOffers,
  formatInr,
  formatOfferRewardLabel,
  getDeliveryEstimate,
} from "@repo/shared";
import { ModalDialog, ModalDialogClose } from "@/components/ui/ModalDialog";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { useStorefrontShell } from "../../api";
import {
  ArrowRightIcon,
  BoxIcon,
  CardIcon,
  HouseIcon,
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
  const setCartQty = useUiStore((s) => s.setCartQty);
  const removeFromCart = useUiStore((s) => s.removeFromCart);
  const addToCart = useUiStore((s) => s.addToCart);

  const shellQuery = useStorefrontShell();
  const settings = shellQuery.data?.settings;
  const offers = useMemo(() => shellQuery.data?.offers ?? [], [shellQuery.data?.offers]);
  const emptyConfig = shellQuery.data?.sectionConfigs["cart_empty"];
  const suggestions = useMemo(
    () => shellQuery.data?.cartSuggestions ?? [],
    [shellQuery.data?.cartSuggestions],
  );

  const offerEvaluation = useMemo(
    () =>
      evaluateCartOffers(
        cartItems.map((item) => ({ price: item.price, quantity: item.qty })),
        offers,
      ),
    [cartItems, offers],
  );

  const delivery = useMemo(
    () =>
      getDeliveryEstimate(
        settings?.minDispatchDays ?? 2,
        settings?.maxDispatchDays ?? 4,
      ),
    [settings?.minDispatchDays, settings?.maxDispatchDays],
  );

  const crossSellItems = useMemo(() => {
    const inCartIds = new Set(cartItems.map((c) => c.productId ?? c.id));
    return suggestions.filter((p) => !inCartIds.has(p.id)).slice(0, 3);
  }, [cartItems, suggestions]);

  const whatsappUrl = settings?.whatsappUrl ?? "";
  const whatsappCheckoutHref = useMemo(() => {
    if (!whatsappUrl) return "#";
    try {
      const base = new URL(whatsappUrl);
      const lines = cartItems.map(
        (item) =>
          `• ${item.title}${item.variantTitle ? ` (${item.variantTitle})` : ""} × ${item.qty} = ${formatInr(item.price * item.qty)}`,
      );
      if (offerEvaluation.appliedOffer) {
        lines.push(
          `Offer Applied: ${offerEvaluation.appliedOffer.offer.title} (-${formatInr(offerEvaluation.discountAmount)})`,
        );
      }
      lines.push(`Total Payable: ${formatInr(offerEvaluation.finalTotal)}`);
      base.searchParams.set(
        "text",
        `Namaste ji! I would like to order these STC incense sticks:\n${lines.join("\n")}`,
      );
      return base.toString();
    } catch {
      return whatsappUrl;
    }
  }, [whatsappUrl, cartItems, offerEvaluation]);

  if (!isCartOpen) return null;

  const isFreeShipping =
    offerEvaluation.finalTotal >= (settings?.freeShippingThreshold ?? 599);

  return (
    <ModalDialog
      open
      onOpenChange={(open) => {
        if (!open) closeCart();
      }}
      title="Your shopping bag"
      variant="custom"
      overlayClassName={styles.dim}
      contentClassName={styles.sheet}
    >
      <div className={styles.grab} aria-hidden="true" />

      <div className={styles.head}>
        <h2>
          Your Bag{" "}
          {offerEvaluation.totalCount > 0 ? `(${offerEvaluation.totalCount})` : ""}
        </h2>
        <ModalDialogClose asChild>
          <button type="button" className={styles.closeBtn} aria-label="Close bag">
            ×
          </button>
        </ModalDialogClose>
      </div>

      <div className={styles.body}>
        {cartItems.length === 0 ? (
          <div className={styles.empty}>
            <img
              src={resolveDisplayMediaUrl("/assets/incense/sgc-z-sandalwood.webp")}
              alt="STC Pure Bamboo-Less Incense"
            />
            <h4>{emptyConfig?.heading ?? "Your bag is empty"}</h4>
            <p>
              {emptyConfig?.subtitle ??
                "Pick your favorite bamboo-less incense sticks—cart savings apply automatically."}
            </p>
            <StoreLink
              href={emptyConfig?.ctaHref ?? "/products"}
              className={styles.emptyCta}
              onClick={closeCart}
            >
              {emptyConfig?.ctaLabel ?? "Browse Incense Sticks"}
            </StoreLink>

            {offers.length > 0 ? (
              <div className={styles.emptyOffers}>
                <span className={styles.emptyOffersTitle}>Active Cart Offers</span>
                {offers.map((offer) => (
                  <div key={offer.id} className={styles.emptyOfferItem}>
                    <strong>
                      {offer.title} ({formatOfferRewardLabel(offer)})
                    </strong>
                    {offer.subtitle ? <span>{offer.subtitle}</span> : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div className={styles.delivery} aria-label="Estimated delivery">
              <ol>
                <li>
                  <span className={styles.deliveryIcon}>
                    <BoxIcon />
                  </span>
                  <b>Ordered</b>
                  <em>{delivery.today}</em>
                </li>
                <li>
                  <span className={styles.deliveryIcon}>
                    <TruckIcon />
                  </span>
                  <b>Dispatched</b>
                  <em>{settings?.shipsInLabel ?? "Within 24h"}</em>
                </li>
                <li>
                  <span className={styles.deliveryIcon}>
                    <HouseIcon />
                  </span>
                  <b>Delivered</b>
                  <em>{delivery.window}</em>
                </li>
              </ol>
            </div>

            {(offerEvaluation.appliedOffer || offerEvaluation.suggestions.length > 0) ? (
              <div className={styles.offerStack} aria-live="polite">
                {offerEvaluation.appliedOffer ? (
                  <div className={styles.offerApplied}>
                    <div className={styles.offerAppliedTop}>
                      <span>✓ {offerEvaluation.appliedOffer.offer.title}</span>
                      <span className={styles.offerSavedPill}>
                        Saving {formatInr(offerEvaluation.appliedOffer.discountAmount)}
                      </span>
                    </div>
                    {offerEvaluation.appliedOffer.offer.subtitle ? (
                      <p className={styles.offerSub}>
                        {offerEvaluation.appliedOffer.offer.subtitle}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                {offerEvaluation.suggestions.slice(0, 2).map((suggestion) => (
                  <div key={suggestion.offer.id} className={styles.offerSuggest}>
                    <div className={styles.offerSuggestHead}>
                      <span>{suggestion.headline}</span>
                      <span className={styles.offerBadgeChip}>
                        {suggestion.rewardLabel}
                      </span>
                    </div>
                    {suggestion.offer.subtitle ? (
                      <p className={styles.offerSub}>{suggestion.offer.subtitle}</p>
                    ) : null}
                    <div className={styles.offerBarTrack} aria-hidden="true">
                      <div
                        className={styles.offerBarFill}
                        style={{ width: `${Math.round(suggestion.progress * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div>
              {cartItems.map((item) => {
                const isJustAdded = lastAddedId === item.id;
                return (
                  <div key={item.id} className={styles.line}>
                    <StoreLink
                      href={item.slug ? `/products/${item.slug}` : "/products"}
                      className={styles.photo}
                      onClick={closeCart}
                    >
                      <img src={resolveDisplayMediaUrl(item.image)} alt={item.title} />
                    </StoreLink>

                    <div>
                      <StoreLink
                        href={item.slug ? `/products/${item.slug}` : "/products"}
                        className={styles.lineTitle}
                        onClick={closeCart}
                      >
                        {item.title}
                      </StoreLink>
                      {item.variantTitle ? (
                        <span className={styles.lineSub}>{item.variantTitle}</span>
                      ) : null}
                      {isJustAdded ? (
                        <span className={styles.addedTag}>Added to bag</span>
                      ) : null}

                      <div className={styles.controls}>
                        <div className={styles.stepper}>
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.title}`}
                            onClick={() => setCartQty(item.id, -1)}
                          >
                            −
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.title}`}
                            onClick={() => setCartQty(item.id, 1)}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className={styles.removeBtn}
                          aria-label={`Remove ${item.title}`}
                          onClick={() => removeFromCart(item.id)}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>

                    <div className={styles.linePrice}>
                      {formatInr(item.price * item.qty)}
                    </div>
                  </div>
                );
              })}
            </div>

            {crossSellItems.length > 0 ? (
              <div className={styles.goesWell}>
                <h4>Complete your ritual</h4>
                {crossSellItems.map((prod) => {
                  const v = prod.variants.find((x) => x.isDefault) ?? prod.variants[0];
                  if (!v) return null;
                  return (
                    <div key={prod.id} className={styles.crossRow}>
                      <img src={resolveDisplayMediaUrl(prod.primaryImage)} alt={prod.name} />
                      <h5>
                        {prod.shortTitle ?? prod.name}
                        <small>
                          {v.title} · {formatInr(v.price)}
                        </small>
                      </h5>
                      <button
                        type="button"
                        className={styles.crossAddBtn}
                        onClick={() =>
                          addToCart({
                            id: v.id,
                            productId: prod.id,
                            slug: prod.slug,
                            title: prod.name,
                            variantTitle: v.title,
                            price: v.price,
                            image: prod.primaryImage,
                          })
                        }
                      >
                        + Add
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : null}

            {settings?.whatsappUrl ? (
              <div className={styles.helpLink}>
                <a href={settings.whatsappUrl} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon />
                  <span>Questions before ordering? Message us on WhatsApp</span>
                </a>
              </div>
            ) : null}
          </>
        )}
      </div>

      {cartItems.length > 0 ? (
        <div className={styles.footer}>
          {offerEvaluation.appliedOffer ? (
            <div className={styles.discountBreakdown}>
              <span>{offerEvaluation.appliedOffer.offer.title}</span>
              <span>−{formatInr(offerEvaluation.discountAmount)}</span>
            </div>
          ) : null}

          <div className={styles.totalRow}>
            <p>
              Total
              <em>
                {isFreeShipping
                  ? settings?.prepaidShippingLabel ?? "Free prepaid delivery unlocked"
                  : settings?.deliveryWindowLabel ?? "Delivered in 2–4 days"}
              </em>
            </p>
            <p>
              {offerEvaluation.discountAmount > 0 ? (
                <s>{formatInr(offerEvaluation.subtotal)}</s>
              ) : null}
              <b>{formatInr(offerEvaluation.finalTotal)}</b>
            </p>
          </div>

          <a
            href={whatsappCheckoutHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.checkoutBtn}
            style={{ textDecoration: "none" }}
          >
            <LockIcon />
            <span>Order on WhatsApp</span>
            <ArrowRightIcon />
          </a>

          <p className={styles.checkoutNote}>
            {settings?.codShippingLabel ?? "Cash on delivery: ₹50 extra"} ·{" "}
            {settings?.prepaidShippingLabel ?? "Pay online: free delivery"}
          </p>

          <div className={`${styles.trustBadges} ${styles.trustBadgesThree}`}>
            <span>
              <TruckIcon /> Shipping in 24h
            </span>
            <span>
              <CardIcon /> UPI / COD
            </span>
            <span>
              <SwapIcon /> 24h Exchange
            </span>
          </div>
        </div>
      ) : null}
    </ModalDialog>
  );
}
