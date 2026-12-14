import { useEffect } from "react";
import { useCurrentUser } from "@/features/auth";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import { useStorefrontShell } from "../../api";
import { CloseIcon, SearchIcon, UserIcon, WhatsAppIcon } from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./MobileMenuDrawer.module.css";

export function MobileMenuDrawer() {
  const isNavOpen = useUiStore((s) => s.isNavOpen);
  const closeNav = useUiStore((s) => s.closeNav);
  const openSearch = useUiStore((s) => s.openSearch);
  const { isAuthenticated, user, role } = useCurrentUser();

  const shellQuery = useStorefrontShell();
  const settings = shellQuery.data?.settings;
  const categories = shellQuery.data?.headerCategories ?? [];
  const offers = shellQuery.data?.offers ?? [];
  const lockupUrl = resolveDisplayMediaUrl(settings?.headerLogoUrl ?? "/assets/brand/stc-lockup.svg");

  useEffect(() => {
    if (!isNavOpen) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNav();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isNavOpen, closeNav]);

  if (!isNavOpen) return null;

  return (
    <>
      <div className={styles.backdrop} aria-hidden="true" onClick={closeNav} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Store menu"
        className={styles.dialog}
      >
        <div className={styles.scr}>
          <div className={styles.panel}>
            <div className={styles.hd}>
              <StoreLink href="/" className={styles.logoLink} aria-label={`${settings?.brandName ?? "STC"} home`} onClick={closeNav}>
                <span
                  className={styles.logoMark}
                  style={
                    lockupUrl
                      ? {
                          WebkitMaskImage: `url("${lockupUrl}")`,
                          maskImage: `url("${lockupUrl}")`,
                        }
                      : undefined
                  }
                  aria-hidden="true"
                />
              </StoreLink>
              <button
                type="button"
                className={styles.closeBtn}
                aria-label="Close menu"
                onClick={closeNav}
              >
                <CloseIcon />
              </button>
            </div>

            <div className={styles.mtop}>
              <div className={styles.sanskrit}>
                {settings?.sanskritMotto ?? "शुद्धं समर्पयामि।"}
              </div>
              <div className={styles.quote}>
                {settings?.mottoTranslation ?? "Pure bamboo-less temple incense"}
              </div>
            </div>

            <button
              type="button"
              className={`${styles.glass} ${styles.glassBtn} ${styles.searchTrigger}`}
              onClick={() => {
                closeNav();
                openSearch();
              }}
            >
              <SearchIcon />
              <span>{settings?.searchPlaceholder ?? "Search incense sticks…"}</span>
            </button>

            <div className={styles.heroStat}>
              <div>
                <b>100%</b>
                <span className={styles.heroStatLabel}>
                  Bamboo-Less <span className={styles.hi}>बाँस रहित</span>
                </span>
              </div>
              <div aria-hidden="true" />
              <div>
                <b>{settings?.happyCustomersLabel ?? "5 lakh+"}</b>
                <span className={styles.heroStatLabel}>
                  Indian Homes <span className={styles.hi}>विश्वास</span>
                </span>
              </div>
            </div>

            <div className={styles.label}>
              <span>Navigation</span>
              <span className={styles.hi}>संग्रह</span>
            </div>

            <div style={{ display: "grid", gap: 8, padding: "0 16px" }}>
              <StoreLink
                href="/"
                className={`${styles.glass} ${styles.glassBtn}`}
                style={{ padding: "14px 16px", fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center" }}
                onClick={closeNav}
              >
                <span>Home</span>
                <span style={{ color: "var(--mn-gold)" }}>→</span>
              </StoreLink>
              <StoreLink
                href="/products"
                className={`${styles.glass} ${styles.glassBtn}`}
                style={{ padding: "14px 16px", fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center" }}
                onClick={closeNav}
              >
                <span>All Products (Incense Sticks)</span>
                <span style={{ color: "var(--mn-gold)" }}>→</span>
              </StoreLink>
              <StoreLink
                href="/profile"
                className={`${styles.glass} ${styles.glassBtn}`}
                style={{ padding: "14px 16px", fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center" }}
                onClick={closeNav}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <UserIcon style={{ width: 17, height: 17, color: "var(--mn-gold)" }} />
                  {isAuthenticated ? `My Profile (${user?.name ?? "Member"})` : "My Profile / Sign In"}
                </span>
                <span style={{ color: "var(--mn-gold)" }}>→</span>
              </StoreLink>
              {role === "ADMIN" ? (
                <StoreLink
                  href="/admin"
                  className={`${styles.glass} ${styles.glassBtn}`}
                  style={{ padding: "14px 16px", fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center" }}
                  onClick={closeNav}
                >
                  <span>Admin Panel</span>
                  <span style={{ color: "var(--mn-gold)" }}>→</span>
                </StoreLink>
              ) : null}
            </div>

            {categories.length > 0 ? (
              <>
                <div className={styles.label}>
                  <span>Filter By Category</span>
                  <span className={styles.hi}>सुगंध चुनें</span>
                </div>
                <div className={styles.cats}>
                  {categories.map((cat) => (
                    <StoreLink
                      key={cat.id}
                      href={`/products?category=${encodeURIComponent(cat.slug)}`}
                      className={`${styles.glass} ${styles.glassBtn} ${styles.catCard}`}
                      onClick={closeNav}
                    >
                      {cat.imageUrl ? (
                        <span className={styles.thumbWrap}>
                          <img src={resolveDisplayMediaUrl(cat.imageUrl)} alt={cat.name} loading="lazy" />
                        </span>
                      ) : null}
                      <b>{cat.name}</b>
                      {cat.hindiName ? <span className={styles.hi}>{cat.hindiName}</span> : null}
                      <i>{cat.productCount} scents</i>
                    </StoreLink>
                  ))}
                </div>
              </>
            ) : null}

            {offers.length > 0 ? (
              <div className={`${styles.glass} ${styles.offer}`} style={{ gridTemplateColumns: "1fr" }}>
                <div>
                  <span className={styles.tag}>CART OFFERS ACTIVE</span>
                  <h3>{offers[0]?.title}</h3>
                  <p>Discounts apply automatically in your Cart Drawer—no coupon codes required.</p>
                  <StoreLink href="/products" className={styles.cta} onClick={closeNav}>
                    Shop Incense Sticks →
                  </StoreLink>
                </div>
              </div>
            ) : null}

            {settings?.whatsappUrl ? (
              <div style={{ padding: "20px 16px 32px" }}>
                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.glass} ${styles.glassBtn}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    padding: "14px 16px",
                    fontWeight: 600,
                  }}
                >
                  <WhatsAppIcon style={{ width: 20, height: 20 }} />
                  <span>Need help? Chat on WhatsApp</span>
                </a>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
