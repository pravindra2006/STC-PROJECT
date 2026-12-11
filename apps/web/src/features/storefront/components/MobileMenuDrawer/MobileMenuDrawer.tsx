import clsx from "clsx";
import type { MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { ModalDialog, ModalDialogClose } from "@/components/ui/ModalDialog";
import { useUiStore } from "@/stores/ui.store";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useStorefrontShell } from "../../api";
import {
  CloseIcon,
  MailIcon,
  MobileTruckIcon,
  SearchIcon,
  UserIcon,
  WhatsAppIcon,
} from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./MobileMenuDrawer.module.css";

export function MobileMenuDrawer() {
  const isNavOpen = useUiStore((s) => s.isNavOpen);
  const closeNav = useUiStore((s) => s.closeNav);
  const openSearch = useUiStore((s) => s.openSearch);
  const { pathname } = useLocation();

  const [activeSub, setActiveSub] = useState<string | null>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const { data: shell } = useStorefrontShell();
  const settings = shell?.settings;
  const drawerGroups = (shell?.navGroups ?? [])
    .filter((g) => g.location === "MOBILE_DRAWER")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const categoryTiles = drawerGroups.filter((g) => g.key !== "most-reviewed");
  const mostReviewedProducts =
    drawerGroups.find((g) => g.key === "most-reviewed")?.featuredProducts ?? [];
  const scentStripLinks = drawerGroups
    .flatMap((g) => g.columns)
    .filter((c) => c.kind === "MOBILE_SCENT_STRIP")
    .flatMap((c) => c.links);
  const poojaChipLinks = drawerGroups
    .flatMap((g) => g.columns)
    .filter((c) => c.kind === "MOBILE_POOJA_CHIPS")
    .flatMap((c) => c.links);
  const primaryOfferHref = settings?.primaryOfferUrl ?? "";
  const whatsappUrl = settings?.whatsappUrl ?? "";
  const trackUrl = settings?.whatsappTrackUrl ?? "";
  const accountUrl = settings?.accountUrl ?? "/account";
  const supportEmailRaw = settings?.supportEmail ?? "";
  const supportEmailHref = supportEmailRaw
    ? supportEmailRaw.startsWith("mailto:")
      ? supportEmailRaw
      : `mailto:${supportEmailRaw}`
    : "";
  const headerLogoUrl = settings?.headerLogoUrl
    ? resolveDisplayMediaUrl(settings.headerLogoUrl, "settings", "default")
    : "";

  const handleClose = () => {
    setActiveSub(null);
    closeNav();
  };

  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    handleClose();
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (isNavOpen && l1Ref.current) {
      l1Ref.current.scrollTop = 0;
    }
  }, [isNavOpen]);

  useEffect(() => {
    if (activeSub && l2Ref.current) {
      l2Ref.current.scrollTop = 0;
    }
  }, [activeSub]);

  const subMenu = activeSub
    ? drawerGroups.find((g) => g.key === activeSub) ?? null
    : null;

  return (
    <ModalDialog
      open={isNavOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
      title="Menu"
      variant="custom"
      overlayClassName={styles.backdrop}
      contentClassName={clsx(styles.dialog, styles.in)}
    >
      <div className={clsx(styles.scr, activeSub && styles.hasSub)}>
        <div ref={l1Ref} className={clsx(styles.panel, styles.l1)}>
          <div className={styles.hd}>
            <StoreLink
              href="/"
              aria-label={settings?.brandName ? `${settings.brandName} home` : "Home"}
              className={styles.logoLink}
              onClick={handleLogoClick}
            >
              {headerLogoUrl ? (
                <img
                  className={styles.logoImg}
                  src={headerLogoUrl}
                  alt={settings?.brandName ?? "STC"}
                  width={150}
                  height={30}
                />
              ) : null}
            </StoreLink>
            <ModalDialogClose asChild>
              <button
                type="button"
                className={styles.closeBtn}
                aria-label="Close menu"
              >
                <CloseIcon />
              </button>
            </ModalDialogClose>
          </div>

          {(settings?.sanskritMotto || settings?.mottoTranslation) ? (
            <div className={styles.mtop}>
              {settings.sanskritMotto ? (
                <div className={styles.sanskrit} lang="sa">
                  {settings.sanskritMotto}
                </div>
              ) : null}
              {settings.mottoTranslation ? (
                <div className={styles.quote}>{settings.mottoTranslation}</div>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            className={clsx(styles.searchTrigger, styles.glass, styles.glassBtn)}
            onClick={() => {
              setActiveSub(null);
              openSearch();
            }}
          >
            <SearchIcon />
            {settings?.searchPlaceholder ?? ""}
          </button>

          {settings?.happyCustomersLabel ? (
            <div className={styles.heroStat}>
              <div>
                <b>{settings.happyCustomersLabel}</b>
                <span className={styles.heroStatLabel}>
                  happy customers ·{" "}
                  <span className={styles.hi} lang="hi">
                    खुश ग्राहक
                  </span>
                </span>
              </div>
            </div>
          ) : null}

          {(settings?.prepaidShippingLabel ||
            settings?.codShippingLabel ||
            settings?.shipsInLabel ||
            settings?.deliveryWindowLabel) ? (
            <div className={styles.trust}>
              {settings.prepaidShippingLabel ? (
                <span>{settings.prepaidShippingLabel}</span>
              ) : null}
              {settings.codShippingLabel ? (
                <span>{settings.codShippingLabel}</span>
              ) : null}
              {(settings.shipsInLabel || settings.deliveryWindowLabel) ? (
                <span>
                  {[settings.shipsInLabel, settings.deliveryWindowLabel]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              ) : null}
            </div>
          ) : null}

          <div className={styles.label}>
            Shop by type
            <span className={styles.hi} lang="hi">
              क्या चाहिए?
            </span>
          </div>

          <div className={styles.cats}>
            {categoryTiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                className={clsx(styles.catCard, styles.glass, styles.glassBtn)}
                onClick={() => setActiveSub(tile.key)}
              >
                <span
                  className={styles.thumbWrap}
                  style={{ background: tile.lqipGradient ?? undefined }}
                >
                  {tile.imageUrl && (
                    <img
                      alt=""
                      width={180}
                      height={96}
                      loading="eager"
                      decoding="async"
                      src={resolveDisplayMediaUrl(tile.imageUrl, "navigation", tile.id)}
                    />
                  )}
                </span>
                {tile.badgeText ? (
                  <span className={clsx(styles.tag, styles.tagNew)}>
                    {tile.badgeText}
                  </span>
                ) : null}
                <b>{tile.label}</b>
                {tile.hindiLabel && (
                  <span className={styles.hi} lang="hi">
                    {tile.hindiLabel}
                  </span>
                )}
                {tile.priceHint && <i>{tile.priceHint}</i>}
              </button>
            ))}
          </div>

          <StoreLink
            className={clsx(styles.offer, styles.glass, styles.glassBtn)}
            href={primaryOfferHref}
            onClick={handleClose}
          >
            <span className={clsx(styles.thumbWrap, styles.offerThumb)}>
              <img
                alt=""
                width={112}
                height={112}
                loading="eager"
                decoding="async"
                src="/assets/menu/sgc-mn-any3.webp"
              />
            </span>
            <div>
              <span className={styles.tag}>BEST VALUE</span>
              <h3>Pick any 3 refills</h3>
              <p>
                <s>₹1,797</s> ₹1,099 · attar spray free
              </p>
              <span className={styles.cta}>Build my set →</span>
            </div>
          </StoreLink>

          <div className={styles.label}>
            Super save offers
            <span className={styles.hi} lang="hi">
              ऑफ़र
            </span>
          </div>

          <div className={clsx(styles.qual, styles.glass)}>
            <div>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3v14" />
                <path d="M8 21h8" />
                <path d="M12 7c2-2 4-2 5-1" />
              </svg>
              <b>Bambooless</b>No bamboo stick inside
            </div>
            <div>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
              <b>IFRA-compliant</b>Fragrance oils
            </div>
          </div>

          <div className={styles.label}>
            New &amp; loved
            <span className={styles.hi} lang="hi">
              नया
            </span>
          </div>

          <div className={styles.showcase}>
            <button
              type="button"
              className={clsx(styles.showcaseCard, styles.glass, styles.glassBtn)}
              onClick={() => setActiveSub("spray")}
            >
              <img
                alt=""
                width={180}
                height={225}
                loading="lazy"
                decoding="async"
                src="/assets/menu/sgc-mn-c-spray.webp"
              />
              <b>Attar spray</b>
              <span className={styles.hi} lang="hi">
                इत्र स्प्रे
              </span>
              <i>6 scents · alcohol-free</i>
              <span className={styles.cta}>Shop now →</span>
            </button>
            <button
              type="button"
              className={clsx(styles.showcaseCard, styles.glass, styles.glassBtn)}
              onClick={() => setActiveSub("perfume")}
            >
              <img
                alt=""
                width={180}
                height={225}
                loading="lazy"
                decoding="async"
                src="/assets/menu/sgc-mn-c-perfume.webp"
              />
              <span className={clsx(styles.tag, styles.tagNew)}>NEW</span>
              <b>Body perfume</b>
              <i>Alcohol-free · lasts up to 24 hours</i>
              <span className={styles.cta}>From ₹999 →</span>
            </button>
          </div>

          <div className={styles.label}>
            Shop by scent
            <span className={styles.hi} lang="hi">
              खुशबू चुनें
            </span>
          </div>

          <div className={styles.strip}>
            {scentStripLinks.map((scent) => (
              <StoreLink key={scent.id} href={scent.href} onClick={handleClose}>
                {scent.imageUrl && (
                  <img
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    src={resolveDisplayMediaUrl(scent.imageUrl, "navigation", scent.id)}
                  />
                )}
                {scent.label}
              </StoreLink>
            ))}
          </div>

          <div className={styles.label}>
            For your pooja
            <span className={styles.hi} lang="hi">
              पूजा के लिए
            </span>
          </div>

          <div className={styles.chips}>
            {poojaChipLinks.map((chip) => (
              <StoreLink
                key={chip.id}
                className={clsx(styles.glass, styles.glassBtn)}
                href={chip.href}
                onClick={handleClose}
              >
                {chip.label}
              </StoreLink>
            ))}
          </div>

          <div className={styles.label}>Most reviewed</div>
          {mostReviewedProducts.map((item) => (
            <StoreLink
              key={item.id}
              className={clsx(styles.prod, styles.glass, styles.glassBtn)}
              href={item.href}
              onClick={handleClose}
            >
              {item.imageUrl && (
                <img
                  src={resolveDisplayMediaUrl(item.imageUrl, "products", item.productSlug)}
                  alt=""
                  width={56}
                  height={56}
                  loading="lazy"
                  decoding="async"
                />
              )}
              <div>
                <b>{item.title}</b>
                {item.meta && (
                  <span className={styles.prodSub}>
                    <em>{item.meta}</em>
                  </span>
                )}
              </div>
              {item.priceLabel && <u>{item.priceLabel}</u>}
            </StoreLink>
          ))}

          <div className={styles.label}>Need help?</div>
          <div className={styles.help}>
            <a
              className={clsx(styles.glass, styles.glassBtn)}
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              WhatsApp us
            </a>
            <a
              className={clsx(styles.glass, styles.glassBtn)}
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MobileTruckIcon />
              Track order
            </a>
            <StoreLink
              className={clsx(styles.glass, styles.glassBtn)}
              href={accountUrl}
              onClick={handleClose}
            >
              <UserIcon />
              My account
            </StoreLink>
            <a className={clsx(styles.glass, styles.glassBtn)} href={supportEmailHref}>
              <MailIcon />
              Email us
            </a>
          </div>

          <div className={styles.endSpacer} />
        </div>

        <div className={styles.dim} aria-hidden="true" />

        {subMenu ? (
          <div
            ref={l2Ref}
            className={clsx(styles.panel, styles.l2, styles.l2On)}
            aria-label={subMenu.label}
          >
            <div className={styles.subHeader}>
              <div className={styles.subBar}>
                <button
                  type="button"
                  className={styles.backLink}
                  onClick={() => setActiveSub(null)}
                >
                  ‹ Menu
                </button>
                <button
                  type="button"
                  className={styles.closeBtn}
                  aria-label="Close menu"
                  onClick={handleClose}
                >
                  <CloseIcon />
                </button>
              </div>
              <h2>{subMenu.label}</h2>
              <div className={styles.subRow}>
                {subMenu.hindiLabel && (
                  <span className={styles.hi} lang="hi">
                    {subMenu.hindiLabel}
                  </span>
                )}
                {subMenu.allLinkHref && subMenu.allLinkLabel && (
                  <StoreLink
                    className={styles.allPill}
                    href={subMenu.allLinkHref}
                    onClick={handleClose}
                  >
                    <span>{subMenu.allLinkLabel}</span>
                  </StoreLink>
                )}
              </div>
            </div>

            {subMenu.highlights.length > 0 && (
              <div className={styles.ql}>
                {subMenu.highlights.map((h) => (
                  <span key={h}>{h}</span>
                ))}
              </div>
            )}

            {subMenu.nudgeTitle && subMenu.nudgeHref && (
              <StoreLink
                className={clsx(styles.nudge, styles.glass, styles.glassBtn)}
                href={subMenu.nudgeHref}
                onClick={handleClose}
              >
                {subMenu.nudgeImageUrl && (
                  <img
                    src={resolveDisplayMediaUrl(subMenu.nudgeImageUrl, "navigation", subMenu.id)}
                    alt=""
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div>
                  <b>{subMenu.nudgeTitle}</b>
                  {subMenu.nudgeSubtitle && <i>{subMenu.nudgeSubtitle}</i>}
                </div>
                <em>→</em>
              </StoreLink>
            )}

            <div className={styles.label}>Choose</div>
            {subMenu.featuredProducts.map((prod) => (
              <StoreLink
                key={prod.id}
                className={clsx(styles.prod, styles.glass, styles.glassBtn)}
                href={prod.href}
                onClick={handleClose}
              >
                {prod.imageUrl && (
                  <img
                    src={resolveDisplayMediaUrl(prod.imageUrl, "products", prod.productSlug)}
                    alt=""
                    width={56}
                    height={56}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div>
                  {prod.tag ? <span className={styles.tag}>{prod.tag}</span> : null}
                  <b>{prod.title}</b>
                  {prod.meta ? (
                    <span className={styles.prodSub}>
                      <em>{prod.meta}</em>
                    </span>
                  ) : null}
                </div>
                {prod.priceLabel && <u>{prod.priceLabel}</u>}
              </StoreLink>
            ))}

            <button
              type="button"
              className={styles.bottomBack}
              onClick={() => setActiveSub(null)}
            >
              ‹ Back to menu
            </button>
          </div>
        ) : null}
      </div>
    </ModalDialog>
  );
}
