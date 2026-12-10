import clsx from "clsx";
import type { MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useUiStore } from "@/stores/ui.store";
import {
  ACCOUNT_URL,
  ANY_THREE_OFFER_URL,
  MOBILE_CATEGORY_TILES,
  MOBILE_MOST_REVIEWED,
  MOBILE_POOJA_CHIPS,
  MOBILE_SCENT_STRIP,
  MOBILE_SUBMENUS,
  SUPPORT_EMAIL,
  WHATSAPP_TRACK_URL,
  WHATSAPP_URL,
} from "../../data/navigation";
import type { MobileSubMenuKey } from "../../types";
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

  const [activeSub, setActiveSub] = useState<MobileSubMenuKey | null>(null);
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);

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
    if (!isNavOpen) {
      document.documentElement.style.overflow = "";
      return;
    }
    document.documentElement.style.overflow = "hidden";
    if (l1Ref.current) l1Ref.current.scrollTop = 0;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveSub(null);
        closeNav();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [isNavOpen, closeNav]);

  useEffect(() => {
    if (activeSub && l2Ref.current) {
      l2Ref.current.scrollTop = 0;
    }
  }, [activeSub]);

  const subMenu = activeSub ? MOBILE_SUBMENUS[activeSub] : null;

  return (
    <div
      className={clsx(styles.dialog, isNavOpen && styles.in)}
      role="dialog"
      aria-modal={isNavOpen ? "true" : undefined}
      aria-hidden={!isNavOpen}
      aria-label="Menu"
      inert={!isNavOpen}
    >
      <div className={styles.backdrop} onClick={handleClose} aria-hidden="true" />

      <div className={clsx(styles.scr, activeSub && styles.hasSub)}>
        <div ref={l1Ref} className={clsx(styles.panel, styles.l1)}>
          <div className={styles.hd}>
            <StoreLink
              href="/"
              aria-label="Sadhna.co home"
              className={styles.logoLink}
              onClick={handleLogoClick}
            >
              <img
                className={styles.logoImg}
                src="/assets/brand/sgd-lockup.webp"
                alt="Sadhna.co"
                width={150}
                height={30}
              />
            </StoreLink>
            <button
              type="button"
              className={styles.closeBtn}
              aria-label="Close menu"
              onClick={handleClose}
            >
              <CloseIcon />
            </button>
          </div>

          <div className={styles.mtop}>
            <div className={styles.sanskrit} lang="sa">
              शुद्धं समर्पयामि।
            </div>
            <div className={styles.quote}>
              Śuddhaṁ Samarpayāmi · &ldquo;I offer that which is pure.&rdquo;
            </div>
          </div>

          <button
            type="button"
            className={clsx(styles.searchTrigger, styles.glass, styles.glassBtn)}
            onClick={() => {
              setActiveSub(null);
              openSearch();
            }}
          >
            <SearchIcon />
            Search Chandan, havan cups, gifts…
          </button>

          <div className={styles.heroStat}>
            <div>
              <b>5 lakh+</b>
              <span className={styles.heroStatLabel}>
                happy customers ·{" "}
                <span className={styles.hi} lang="hi">
                  खुश ग्राहक
                </span>
              </span>
            </div>
          </div>

          <div className={styles.trust}>
            <span>Free delivery on prepaid</span>
            <span>Cash on delivery</span>
            <span>Ships in 24 hours · Delivered in 3–4 days</span>
          </div>

          <div className={styles.label}>
            Shop by type
            <span className={styles.hi} lang="hi">
              क्या चाहिए?
            </span>
          </div>

          <div className={styles.cats}>
            {MOBILE_CATEGORY_TILES.map((tile) => (
              <button
                key={tile.key}
                type="button"
                className={clsx(styles.catCard, styles.glass, styles.glassBtn)}
                onClick={() => setActiveSub(tile.key)}
              >
                <span
                  className={styles.thumbWrap}
                  style={{ background: tile.lqipGradient }}
                >
                  <img
                    alt=""
                    width={180}
                    height={96}
                    loading="eager"
                    decoding="async"
                    src={tile.image}
                  />
                </span>
                {tile.isNew ? (
                  <span className={clsx(styles.tag, styles.tagNew)}>NEW</span>
                ) : null}
                <b>{tile.title}</b>
                <span className={styles.hi} lang="hi">
                  {tile.hindi}
                </span>
                <i>{tile.priceHint}</i>
              </button>
            ))}
          </div>

          <StoreLink
            className={clsx(styles.offer, styles.glass, styles.glassBtn)}
            href={ANY_THREE_OFFER_URL}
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
            {MOBILE_SCENT_STRIP.map((scent) => (
              <StoreLink key={scent.name} href={scent.href} onClick={handleClose}>
                <img
                  alt=""
                  width={64}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  src={scent.image}
                />
                {scent.name}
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
            {MOBILE_POOJA_CHIPS.map((chip) => (
              <StoreLink
                key={chip.label}
                className={clsx(styles.glass, styles.glassBtn)}
                href={chip.href}
                onClick={handleClose}
              >
                {chip.label}
              </StoreLink>
            ))}
          </div>

          <div className={styles.label}>Most reviewed</div>
          {MOBILE_MOST_REVIEWED.map((item) => (
            <StoreLink
              key={item.title}
              className={clsx(styles.prod, styles.glass, styles.glassBtn)}
              href={item.href}
              onClick={handleClose}
            >
              <img
                src={item.image}
                alt=""
                width={56}
                height={56}
                loading="lazy"
                decoding="async"
              />
              <div>
                <b>{item.title}</b>
                <span className={styles.prodSub}>
                  <em>{item.rating}</em> · {item.reviews}
                </span>
              </div>
              <u>{item.price}</u>
            </StoreLink>
          ))}

          <div className={styles.label}>Need help?</div>
          <div className={styles.help}>
            <a
              className={clsx(styles.glass, styles.glassBtn)}
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              WhatsApp us
            </a>
            <a
              className={clsx(styles.glass, styles.glassBtn)}
              href={WHATSAPP_TRACK_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MobileTruckIcon />
              Track order
            </a>
            <a className={clsx(styles.glass, styles.glassBtn)} href={ACCOUNT_URL}>
              <UserIcon />
              My account
            </a>
            <a className={clsx(styles.glass, styles.glassBtn)} href={SUPPORT_EMAIL}>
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
            aria-label={subMenu.title}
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
              <h2>{subMenu.title}</h2>
              <div className={styles.subRow}>
                <span className={styles.hi} lang="hi">
                  {subMenu.hindi}
                </span>
                <StoreLink
                  className={styles.allPill}
                  href={subMenu.seeAllHref}
                  onClick={handleClose}
                >
                  <span>{subMenu.seeAllLabel}</span>
                </StoreLink>
              </div>
            </div>

            <div className={styles.ql}>
              {subMenu.highlights.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>

            <StoreLink
              className={clsx(styles.nudge, styles.glass, styles.glassBtn)}
              href={subMenu.nudge.href}
              onClick={handleClose}
            >
              <img
                src={subMenu.nudge.image}
                alt=""
                width={56}
                height={56}
                loading="lazy"
                decoding="async"
              />
              <div>
                <b>{subMenu.nudge.title}</b>
                <i>{subMenu.nudge.subtitle}</i>
              </div>
              <em>→</em>
            </StoreLink>

            <div className={styles.label}>Choose</div>
            {subMenu.products.map((prod) => (
              <StoreLink
                key={prod.title}
                className={clsx(styles.prod, styles.glass, styles.glassBtn)}
                href={prod.href}
                onClick={handleClose}
              >
                <img
                  src={prod.image}
                  alt=""
                  width={56}
                  height={56}
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  {prod.tag ? <span className={styles.tag}>{prod.tag}</span> : null}
                  <b>{prod.title}</b>
                  {prod.rating && prod.reviews ? (
                    <span className={styles.prodSub}>
                      <em>{prod.rating}</em> · {prod.reviews}
                    </span>
                  ) : null}
                </div>
                <u>{prod.price}</u>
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
    </div>
  );
}
