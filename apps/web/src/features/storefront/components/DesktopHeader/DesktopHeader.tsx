import clsx from "clsx";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { Link, useLocation } from "react-router";
import skStyles from "@/components/ui/StateFeedback/StoreSkeletons.module.css";
import { useScrolledPast } from "@/hooks/useScrolledPast";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { useStorefrontShell } from "../../api";
import {
  ArrowRightIcon,
  BagIcon,
  SearchIcon,
  TruckIcon,
  UserIcon,
  WhatsAppIcon,
} from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./DesktopHeader.module.css";

function staggerStyle(index: number): CSSProperties {
  return { "--i": index } as CSSProperties;
}

export function DesktopHeader() {
  const activeMegaMenu = useUiStore((s) => s.activeMegaMenu);
  const setActiveMegaMenu = useUiStore((s) => s.setActiveMegaMenu);
  const openSearch = useUiStore((s) => s.openSearch);
  const openCart = useUiStore((s) => s.openCart);
  const cartItems = useUiStore((s) => s.cartItems);
  const cartPopTick = useUiStore((s) => s.cartPopTick);

  const isFloating = useScrolledPast(60);
  const { pathname } = useLocation();

  const headerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const foilRef = useRef<HTMLSpanElement>(null);
  const wispPathRef = useRef<SVGPathElement>(null);
  const bagBtnRef = useRef<HTMLButtonElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Partial<Record<string, HTMLDivElement | null>>>({});
  const hoverTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const { data: shell, isPending } = useStorefrontShell();
  const settings = shell?.settings;
  const headerGroups = (shell?.navGroups ?? [])
    .filter((g) => g.location === "HEADER")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const offerLabel = settings?.megaMenuOfferLabel ?? "";
  const offerHref = settings?.megaMenuOfferHref ?? "";
  const whatsappUrl = settings?.whatsappUrl ?? "";
  const trackUrl = settings?.whatsappTrackUrl ?? "";
  const accountUrl = settings?.accountUrl ?? "/account";
  const supportEmailRaw = settings?.supportEmail ?? "";
  const supportEmailHref = supportEmailRaw
    ? supportEmailRaw.startsWith("mailto:")
      ? supportEmailRaw
      : `mailto:${supportEmailRaw}`
    : "";
  const supportEmailLabel = supportEmailRaw.replace(/^mailto:/, "");

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Subtle initial brand reveal + wisp animation matching reference behavior
  useEffect(() => {
    if (!window.matchMedia("(min-width: 990px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ease = "cubic-bezier(.2,.7,.2,1)";
    const logo = logoRef.current;
    const foil = foilRef.current;
    const wisp = wispPathRef.current;

    if (logo) {
      logo.animate(
        [
          { clipPath: "inset(0 100% 0 0)", opacity: 0 },
          { clipPath: "inset(0 0 0 0)", opacity: 1 },
        ],
        { duration: 1100, easing: ease, fill: "backwards" },
      );
    }

    const wispTimer = window.setTimeout(() => {
      wisp?.animate(
        [
          { strokeDashoffset: 60, opacity: 0, transform: "translateY(4px)" },
          { strokeDashoffset: 20, opacity: 0.9, offset: 0.45 },
          { strokeDashoffset: 0, opacity: 0, transform: "translateY(-10px)" },
        ],
        { duration: 2200, easing: ease },
      );
    }, 700);

    const foilTimer = window.setTimeout(() => {
      foil?.animate([{ backgroundPosition: "100% 0" }, { backgroundPosition: "0 0" }], {
        duration: 1500,
        easing: ease,
      });
    }, 400);

    return () => {
      window.clearTimeout(wispTimer);
      window.clearTimeout(foilTimer);
    };
  }, []);

  // Pop cart icon via WAAPI without extra React state/renders
  useEffect(() => {
    if (cartPopTick === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    bagBtnRef.current?.animate(
      [
        { transform: "none" },
        { transform: "scale(1.25) rotate(-8deg)", offset: 0.4 },
        { transform: "none" },
      ],
      { duration: 600, easing: "cubic-bezier(.2,.7,.2,1)" },
    );
  }, [cartPopTick]);

  // Synchronize clip backdrop scale/cap position cleanly on panel open/close
  useLayoutEffect(() => {
    const bg = bgRef.current;
    const cap = capRef.current;
    if (!bg || !cap) return;

    if (!activeMegaMenu) {
      bg.style.transform = "scaleY(0)";
      cap.style.transform = "";
      return;
    }

    const el = panelRefs.current[activeMegaMenu];
    const height = el ? el.offsetHeight : 0;
    bg.style.transform = height ? `scaleY(${height / 100})` : "scaleY(0)";
    cap.style.transform = height ? `translateY(${height - (isFloating ? 17 : 0)}px)` : "";
  }, [activeMegaMenu, isFloating]);

  // Escape closes mega-menu
  useEffect(() => {
    if (!activeMegaMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveMegaMenu(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [activeMegaMenu, setActiveMegaMenu]);

  const clearTimers = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleOpen = (key: string) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (activeMegaMenu === key) return;
    if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(
      () => setActiveMegaMenu(key),
      activeMegaMenu ? 0 : 70,
    );
  };

  const scheduleClose = (delay = 160) => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setActiveMegaMenu(null), delay);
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

  const isOpen = activeMegaMenu !== null;

  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      <div
        ref={headerRef}
        className={clsx(
          styles.header,
          isFloating && styles.floating,
          isOpen && styles.open,
        )}
        role="banner"
        onMouseEnter={() => {
          if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
          }
        }}
        onMouseLeave={() => scheduleClose(160)}
        onBlur={(e) => {
          if (!headerRef.current?.contains(e.relatedTarget as Node | null)) {
            scheduleClose(160);
          }
        }}
      >
        <div className={styles.gl} aria-hidden="true" />
        <div className={styles.pl} aria-hidden="true" />

        <div className={styles.wrap}>
          <Link
            ref={logoRef}
            className={styles.logo}
            to="/"
            aria-label={settings?.brandName ? `${settings.brandName} home` : "Home"}
            onClick={handleLogoClick}
            onMouseEnter={() => {
              puffWisp();
              if (isOpen) setActiveMegaMenu(null);
            }}
          >
            <span ref={foilRef} className={styles.foil} />
            <svg className={styles.wisp} viewBox="0 0 22 34" aria-hidden="true">
              <path ref={wispPathRef} d="M11 33c-4-5 5-8 1-13s-5-7 0-11 2-7-1-8" />
            </svg>
          </Link>

          <nav className={styles.nav} aria-label="Shop">
            {isPending && !shell
              ? [56, 74, 78, 66, 54, 86, 44].map((w, idx) => (
                  <span
                    key={idx}
                    className={skStyles.shimmerDark}
                    aria-hidden="true"
                    style={{
                      width: w,
                      height: 14,
                      borderRadius: 999,
                      alignSelf: "center",
                    }}
                  />
                ))
              : headerGroups.map((item) => {
                  const active = activeMegaMenu === item.key;
                  return (
                    <StoreLink
                      key={item.id}
                      href={item.href ?? `/collections/${item.key}`}
                      className={clsx(styles.navLink, active && styles.navLinkActive)}
                      onMouseEnter={() => scheduleOpen(item.key)}
                      onMouseLeave={() => {
                        if (hoverTimerRef.current !== null) {
                          window.clearTimeout(hoverTimerRef.current);
                          hoverTimerRef.current = null;
                        }
                      }}
                      onFocus={() => setActiveMegaMenu(item.key)}
                      onClick={() => {
                        clearTimers();
                        setActiveMegaMenu(null);
                      }}
                    >
                      {item.label}
                    </StoreLink>
                  );
                })}
          </nav>

          <div
            className={styles.icons}
            onMouseEnter={() => {
              clearTimers();
              if (isOpen) setActiveMegaMenu(null);
            }}
          >
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Search"
              onClick={openSearch}
            >
              <SearchIcon />
            </button>
            <a
              className={styles.iconBtn}
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Track order"
            >
              <TruckIcon />
            </a>
            <StoreLink className={styles.iconBtn} href={accountUrl} aria-label="My account">
              <UserIcon />
            </StoreLink>
            <button
              ref={bagBtnRef}
              type="button"
              className={styles.iconBtn}
              aria-label={totalItems > 0 ? `Cart, ${totalItems} items` : "Cart"}
              onClick={openCart}
            >
              <BagIcon />
              {totalItems > 0 ? <em className={styles.badge}>{totalItems}</em> : null}
            </button>
          </div>
        </div>

        <div className={styles.clip} aria-hidden="true">
          <div ref={bgRef} className={styles.bg} />
          <div ref={capRef} className={styles.cap} />
        </div>

        {headerGroups.map((panel) => {
          const panelActive = activeMegaMenu === panel.key;
          const bigLinks = panel.columns
            .filter((c) => c.kind === "BIG_LINK")
            .flatMap((c) => c.links);
          const linkCols = panel.columns.filter((c) => c.kind !== "BIG_LINK");
          let staggerIndex = 0;
          const nextIdx = () => staggerIndex++;

          return (
            <div
              key={panel.id}
              ref={(el) => {
                panelRefs.current[panel.key] = el;
              }}
              className={clsx(styles.panel, panelActive && styles.panelOn)}
              aria-hidden={!panelActive}
            >
              <div className={styles.panelInner}>
                <div className={styles.panelBig}>
                  {panel.eyebrow && (
                    <span
                      className={clsx(styles.panelEb, styles.stagger)}
                      style={staggerStyle(nextIdx())}
                    >
                      {panel.eyebrow}
                    </span>
                  )}
                  {bigLinks.map((link) => (
                    <StoreLink
                      key={link.id}
                      href={link.href}
                      className={styles.stagger}
                      style={staggerStyle(nextIdx())}
                      tabIndex={panelActive ? 0 : -1}
                      onClick={() => {
                        clearTimers();
                        setActiveMegaMenu(null);
                      }}
                    >
                      {link.label}
                    </StoreLink>
                  ))}
                  {panel.allLinkHref && panel.allLinkLabel && (
                    <StoreLink
                      href={panel.allLinkHref}
                      className={clsx(styles.panelAll, styles.stagger)}
                      style={staggerStyle(nextIdx())}
                      tabIndex={panelActive ? 0 : -1}
                      onClick={() => {
                        clearTimers();
                        setActiveMegaMenu(null);
                      }}
                    >
                      {panel.allLinkLabel}
                      <ArrowRightIcon />
                    </StoreLink>
                  )}
                </div>

                <div className={styles.panelSm}>
                  {linkCols.map((col) => (
                    <div
                      key={col.id}
                      className={clsx(styles.col, styles.stagger)}
                      style={staggerStyle(nextIdx())}
                    >
                      {col.heading && (
                        <span className={styles.colHeading}>{col.heading}</span>
                      )}
                      {col.links.map((link) => (
                        <StoreLink
                          key={link.id}
                          href={link.href}
                          tabIndex={panelActive ? 0 : -1}
                          onClick={() => {
                            clearTimers();
                            setActiveMegaMenu(null);
                          }}
                        >
                          {link.label}
                        </StoreLink>
                      ))}
                    </div>
                  ))}
                </div>

                <div className={styles.panelFeatured}>
                  {panel.featuredProducts.map((item) => (
                    <StoreLink
                      key={item.id}
                      href={item.href}
                      className={styles.stagger}
                      style={staggerStyle(nextIdx())}
                      tabIndex={panelActive ? 0 : -1}
                      onClick={() => {
                        clearTimers();
                        setActiveMegaMenu(null);
                      }}
                    >
                      <span
                        className={styles.tile}
                        style={{ aspectRatio: item.aspectRatio }}
                      >
                        {item.imageUrl && (
                          <img
                            src={resolveDisplayMediaUrl(item.imageUrl, "products", item.productSlug)}
                            alt={item.title}
                            loading="lazy"
                            decoding="async"
                            width={560}
                            height={560}
                          />
                        )}
                      </span>
                      <b>{item.title}</b>
                      <span className={styles.meta}>
                        <span>{item.meta}</span>
                        <em>{item.priceLabel}</em>
                      </span>
                    </StoreLink>
                  ))}
                </div>

                <div
                  className={clsx(styles.panelFoot, styles.stagger)}
                  style={staggerStyle(nextIdx())}
                >
                  <StoreLink
                    className={styles.panelOffer}
                    href={offerHref}
                    tabIndex={panelActive ? 0 : -1}
                    onClick={() => {
                      clearTimers();
                      setActiveMegaMenu(null);
                    }}
                  >
                    {offerLabel}
                    <ArrowRightIcon />
                  </StoreLink>
                  <span>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={panelActive ? 0 : -1}
                    >
                      <WhatsAppIcon />
                      WhatsApp us
                    </a>
                    <a href={supportEmailHref} tabIndex={panelActive ? 0 : -1}>
                      {supportEmailLabel}
                    </a>
                    <a
                      href={trackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={panelActive ? 0 : -1}
                    >
                      Track order
                    </a>
                    <StoreLink href={accountUrl} tabIndex={panelActive ? 0 : -1}>
                      My account
                    </StoreLink>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        className={clsx(styles.scrim, isOpen && styles.scrimOpen)}
        aria-hidden="true"
      />
    </>
  );
}
