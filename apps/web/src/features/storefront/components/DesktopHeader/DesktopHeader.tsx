import clsx from "clsx";
import { useEffect, useId, useRef } from "react";
import { useLocation } from "react-router";
import { formatInr, formatOfferRewardLabel } from "@repo/shared";
import { useCurrentUser } from "@/features/auth";
import { useScrolledPast } from "@/hooks/useScrolledPast";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { useStorefrontShell } from "../../api";
import {
  ArrowRightIcon,
  BagIcon,
  CaretIcon,
  SearchIcon,
  TruckIcon,
  UserIcon,
} from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./DesktopHeader.module.css";

type DesktopHeaderProps = {
  sticky?: boolean;
};

export function DesktopHeader({ sticky = true }: DesktopHeaderProps) {
  const { pathname } = useLocation();
  const panelId = useId();
  const isFloating = useScrolledPast(60);
  const closeTimerRef = useRef<number | null>(null);

  const logoRef = useRef<HTMLAnchorElement>(null);
  const foilRef = useRef<HTMLSpanElement>(null);
  const wispPathRef = useRef<SVGPathElement>(null);
  const bagBtnRef = useRef<HTMLButtonElement>(null);

  const shellQuery = useStorefrontShell();
  const { isAuthenticated, user } = useCurrentUser();
  const isProductsOpen = useUiStore((s) => s.isProductsMenuOpen);
  const setProductsMenuOpen = useUiStore((s) => s.setProductsMenuOpen);
  const cartItems = useUiStore((s) => s.cartItems);
  const cartPopTick = useUiStore((s) => s.cartPopTick);
  const openCart = useUiStore((s) => s.openCart);
  const openSearch = useUiStore((s) => s.openSearch);

  const settings = shellQuery.data?.settings;
  const categories = shellQuery.data?.headerCategories ?? [];
  const offers = shellQuery.data?.offers ?? [];
  const featured = (shellQuery.data?.cartSuggestions ?? []).slice(0, 2);
  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const floatingActive = sticky && isFloating;

  // Initial gold foil & incense wisp reveal animation
  useEffect(() => {
    if (!window.matchMedia("(min-width: 990px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ease = "cubic-bezier(.2,.7,.2,1)";
    logoRef.current?.animate(
      [
        { clipPath: "inset(0 100% 0 0)", opacity: 0 },
        { clipPath: "inset(0 0 0 0)", opacity: 1 },
      ],
      { duration: 1100, easing: ease, fill: "backwards" },
    );

    const wispTimer = window.setTimeout(() => {
      wispPathRef.current?.animate(
        [
          { strokeDashoffset: 60, opacity: 0, transform: "translateY(4px)" },
          { strokeDashoffset: 20, opacity: 0.9, offset: 0.45 },
          { strokeDashoffset: 0, opacity: 0, transform: "translateY(-10px)" },
        ],
        { duration: 2200, easing: ease },
      );
    }, 700);

    const foilTimer = window.setTimeout(() => {
      foilRef.current?.animate([{ backgroundPosition: "100% 0" }, { backgroundPosition: "0 0" }], {
        duration: 1500,
        easing: ease,
      });
    }, 400);

    return () => {
      window.clearTimeout(wispTimer);
      window.clearTimeout(foilTimer);
    };
  }, []);

  const scheduleClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setProductsMenuOpen(false);
    }, 160);
  };

  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const puffWisp = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    wispPathRef.current?.animate(
      [
        { strokeDashoffset: 60, opacity: 0, transform: "translateY(4px)" },
        { strokeDashoffset: 20, opacity: 0.9, offset: 0.45 },
        { strokeDashoffset: 0, opacity: 0, transform: "translateY(-10px)" },
      ],
      { duration: 2200, easing: "cubic-bezier(.2,.7,.2,1)" },
    );
  };

  useEffect(() => {
    setProductsMenuOpen(false);
  }, [pathname, setProductsMenuOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProductsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setProductsMenuOpen]);

  const isHome = pathname === "/";
  const isProductsRoute = pathname === "/products" || pathname.startsWith("/products/");
  const isProfileRoute = pathname === "/profile" || pathname === "/account";
  const lockupMaskUrl = resolveDisplayMediaUrl(
    settings?.headerLogoUrl ?? "/assets/brand/stc-lockup.svg",
  );

  return (
    <>
      <div
        className={clsx(styles.scrim, isProductsOpen && styles.scrimOpen)}
        aria-hidden={!isProductsOpen}
        onClick={() => setProductsMenuOpen(false)}
      />

      <header
        className={clsx(
          styles.header,
          floatingActive && styles.floating,
        )}
        onMouseLeave={scheduleClose}
        onMouseEnter={cancelClose}
      >
        <div className={styles.gl} aria-hidden="true" />
        <div className={styles.pl} aria-hidden="true" />

        <div className={styles.wrap}>
          <StoreLink
            ref={logoRef}
            href="/"
            className={styles.logo}
            aria-label={`${settings?.brandName ?? "STC"} home`}
            onClick={() => setProductsMenuOpen(false)}
            onMouseEnter={() => {
              puffWisp();
              setProductsMenuOpen(false);
            }}
          >
            <span
              ref={foilRef}
              className={styles.foil}
              style={
                lockupMaskUrl
                  ? {
                      WebkitMaskImage: `url("${lockupMaskUrl}")`,
                      maskImage: `url("${lockupMaskUrl}")`,
                    }
                  : undefined
              }
            />
            <svg className={styles.wisp} viewBox="0 0 22 34" aria-hidden="true">
              <path ref={wispPathRef} d="M11 33c-4-5 5-8 1-13s-5-7 0-11 2-7-1-8" />
            </svg>
          </StoreLink>

          <nav className={styles.nav} aria-label="Main navigation">
            <StoreLink
              href="/"
              className={clsx(styles.navLink, isHome && styles.navLinkActive)}
              onMouseEnter={() => setProductsMenuOpen(false)}
              onClick={() => setProductsMenuOpen(false)}
            >
              Home
            </StoreLink>

            <StoreLink
              href="/products"
              className={clsx(
                styles.navLink,
                (isProductsRoute || isProductsOpen) && styles.navLinkActive,
              )}
              aria-expanded={isProductsOpen}
              aria-controls={panelId}
              onMouseEnter={() => {
                cancelClose();
                setProductsMenuOpen(true);
              }}
              onFocus={() => setProductsMenuOpen(true)}
              onClick={() => setProductsMenuOpen(false)}
            >
              <span>Products</span>
              <CaretIcon className={clsx(styles.caret, isProductsOpen && styles.caretOpen)} />
            </StoreLink>
          </nav>

          <div
            className={styles.icons}
            onMouseEnter={() => setProductsMenuOpen(false)}
          >
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Search incense sticks"
              onClick={openSearch}
            >
              <SearchIcon />
            </button>

            <StoreLink
              href="/profile"
              className={clsx(styles.iconBtn, isProfileRoute && styles.iconBtnActive)}
              aria-label={isAuthenticated ? `My profile (${user?.name ?? "Member"})` : "My profile"}
              title={isAuthenticated ? `Profile · ${user?.name ?? "Member"}` : "My profile"}
              onClick={() => setProductsMenuOpen(false)}
            >
              <UserIcon />
              {isAuthenticated ? <span className={styles.authDot} aria-hidden="true" /> : null}
            </StoreLink>

            <button
              ref={bagBtnRef}
              type="button"
              className={clsx(styles.iconBtn, cartPopTick > 0 && styles.bagPop)}
              key={cartPopTick}
              aria-label={`Open shopping bag (${totalCount} items)`}
              onClick={openCart}
            >
              <BagIcon />
              {totalCount > 0 ? <em className={styles.badge}>{totalCount}</em> : null}
            </button>
          </div>
        </div>

        <div
          id={panelId}
          className={clsx(styles.panel, isProductsOpen && styles.panelOn)}
          aria-hidden={!isProductsOpen}
        >
          <div className={styles.panelInner}>
            <div className={styles.panelBig}>
              <span className={styles.panelEb}>Filter Products By Category</span>
              {categories.map((cat) => (
                <StoreLink
                  key={cat.id}
                  href={`/products?category=${encodeURIComponent(cat.slug)}`}
                  tabIndex={isProductsOpen ? 0 : -1}
                  onClick={() => setProductsMenuOpen(false)}
                >
                  {cat.name}
                </StoreLink>
              ))}
              <StoreLink
                href="/products"
                className={styles.panelAll}
                tabIndex={isProductsOpen ? 0 : -1}
                onClick={() => setProductsMenuOpen(false)}
              >
                <span>All Incense Sticks</span>
                <ArrowRightIcon />
              </StoreLink>
            </div>

            <div className={styles.panelSm}>
              <span className={styles.colHeading}>Automatic Cart Savings</span>
              {offers.length > 0 ? (
                <div className={styles.col}>
                  {offers.slice(0, 4).map((offer) => (
                    <StoreLink
                      key={offer.id}
                      href="/products"
                      tabIndex={isProductsOpen ? 0 : -1}
                      onClick={() => setProductsMenuOpen(false)}
                    >
                      {offer.badgeText
                        ? `${offer.badgeText} — ${offer.title}`
                        : `${formatOfferRewardLabel(offer)} — ${offer.title}`}
                    </StoreLink>
                  ))}
                </div>
              ) : (
                <p style={{ color: "var(--ink-warm-3)", fontSize: 14 }}>
                  Explore hand-rolled bamboo-less incense crafted in small batches.
                </p>
              )}
            </div>

            <div className={styles.panelFeatured}>
              {featured.map((prod) => {
                const defaultVar =
                  prod.variants.find((v) => v.isDefault) ?? prod.variants[0];
                return (
                  <StoreLink
                    key={prod.id}
                    href={`/products/${prod.slug}`}
                    tabIndex={isProductsOpen ? 0 : -1}
                    onClick={() => setProductsMenuOpen(false)}
                  >
                    <div className={styles.tile}>
                      <img
                        src={resolveDisplayMediaUrl(prod.primaryImage)}
                        alt={prod.name}
                        width={560}
                        height={420}
                        loading="eager"
                        decoding="async"
                      />
                    </div>
                    <b>{prod.shortTitle ?? prod.name}</b>
                    <div className={styles.meta}>
                      <span>{prod.hindiName ?? prod.scentGroup ?? "Incense Sticks"}</span>
                      {defaultVar ? <em>{formatInr(defaultVar.price)}</em> : null}
                    </div>
                  </StoreLink>
                );
              })}
            </div>

            <div className={styles.panelFoot}>
              <span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                  <TruckIcon />
                  {settings?.prepaidShippingLabel ?? "Free delivery on prepaid orders"}
                </span>
              </span>
              <span className={styles.panelOffer}>
                {offers[0]
                  ? `${offers[0].title} (${formatOfferRewardLabel(offers[0])}) — Auto-applied in bag`
                  : "100% Charcoal-Free & Bamboo-Less"}
              </span>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
