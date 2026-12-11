import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { StoreLink, useStorefrontShell } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { CollectionArrowIcon } from "../CollectionArrowIcon";
import {
  CollectionsSocialIcon,
  FooterMailFilledIcon,
  FooterWhatsAppFilledIcon,
} from "./CollectionsFooterIcons";
import styles from "./CollectionsFooter.module.css";

export function CollectionsFooter() {
  const marqueeRef = useRef<HTMLDivElement>(null);
  const { data: shell } = useStorefrontShell();
  const settings = shell?.settings;
  const footerColumns = (shell?.navGroups ?? [])
    .filter((g) => g.location === "FOOTER_COLLECTIONS")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const socialLinks = shell?.socialLinks ?? [];
  const mantraText =
    settings?.mantraText ??
    "ॐ भूर् भुवः स्वः। तत् सवितुर्वरेण्यं। भर्गो देवस्य धीमहि। धियो यो नः प्रचोदयात् ॥";
  const signupUrl =
    settings?.newsletterSignupUrl ??
    "https://app.powerfulform.com/share/f1xegw-fe/92300?locale=en";
  const wholesaleUrl =
    settings?.wholesaleInquiryUrl ??
    "https://app.powerfulform.com/share/f1xegw-fe/101344?locale=en";
  const whatsappUrl = settings?.whatsappUrl ?? "#";
  const supportEmailRaw = settings?.supportEmail ?? "support@sadhna.co";
  const supportEmailHref = supportEmailRaw.startsWith("mailto:")
    ? supportEmailRaw
    : `mailto:${supportEmailRaw}`;
  const supportEmailLabel = supportEmailRaw.replace(/^mailto:/, "");
  const footerLogoUrl = resolveDisplayMediaUrl(
    settings?.footerLogoUrl ??
      "/assets/collections/Logo_1200_X_630_6436f73c-1e97-4ce7-a9f8-d6fe67ad947a.png",
    "settings",
    "default",
  );
  const [marqueeInView, setMarqueeInView] = useState(true);
  const [openColumnIds, setOpenColumnIds] = useState<Record<string, boolean>>({});
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 768px)").matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = marqueeRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setMarqueeInView(entry.isIntersecting);
      },
      { threshold: 0 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggleColumn = (id: string) => {
    setOpenColumnIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <footer className={styles.customFooter} role="contentinfo">
      <div ref={marqueeRef} className={styles.customFooterBottom}>
        <div className={styles.scrollingContainer}>
          <div className={clsx(styles.scrollWrapper, !marqueeInView && styles.paused)}>
            <div className={styles.scrollingText} lang="sa">
              {mantraText}
            </div>
            <div className={styles.scrollingText} lang="sa" aria-hidden="true">
              {mantraText}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.footerContainer}>
        <div className={styles.footerTopBox}>
          <div className={styles.footerNewsletter}>
            <h3>
              {settings?.collectionsFooterHeading ??
                "Stay Connected to Daily Pooja Essentials"}
            </h3>

            <a
              href={signupUrl}
              className={styles.signUpBtn}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className={styles.signUpText}>Sign up for updates</span>
              <span className={styles.signUpArrowWrap}>
                <CollectionArrowIcon className={styles.signUpArrowIcon} />
              </span>
            </a>

            <span className={styles.wholesaleWrap}>
              <a
                href={wholesaleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.wholesaleBtn}
              >
                Wholesale/ Bulk / B2B
              </a>
            </span>
          </div>

          <div className={styles.footerLinksGrid}>
            {footerColumns.map((column) => {
              const isOpen = Boolean(openColumnIds[column.id]);
              const links = column.columns.flatMap((c) => c.links);
              return (
                <div key={column.id} className={styles.footerColumn}>
                  <button
                    type="button"
                    className={styles.footerAccordion}
                    disabled={!isMobile}
                    aria-expanded={isMobile ? isOpen : undefined}
                    aria-controls={`collections-footer-panel-${column.id}`}
                    onClick={() => toggleColumn(column.id)}
                  >
                    {column.label} <span>{isOpen ? "-" : "+"}</span>
                  </button>
                  <div
                    id={`collections-footer-panel-${column.id}`}
                    className={clsx(styles.footerPanel, isOpen && styles.footerPanelOpen)}
                  >
                    <ul className={styles.footerPanelList}>
                      {links.map((link) => (
                        <li key={link.id}>
                          <StoreLink href={link.href}>{link.label}</StoreLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.footerBottom}>
          <div className={styles.footerContactInfo}>
            <span className={styles.contactRow}>
              <FooterWhatsAppFilledIcon className={styles.contactIcon} />
              <a
                className={styles.contactLinks}
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Whatsapp Support
              </a>
            </span>

            <span className={clsx(styles.contactRow, styles.contactRowLast)}>
              <FooterMailFilledIcon className={styles.contactIcon} />
              <a className={styles.contactLinks} href={supportEmailHref}>
                {supportEmailLabel}
              </a>
            </span>
          </div>

          <div className={styles.footerLogo}>
            <button
              type="button"
              className={styles.logoScrollBtn}
              aria-label="Back to top"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <img
                src={footerLogoUrl}
                alt={settings?.brandName ?? "Sadhna.co logo"}
                width={170}
                height={100}
                loading="lazy"
                decoding="async"
              />
            </button>
          </div>

          <div className={styles.footerAddress}>
            <p className={styles.addsPara}>Address:</p>
            <span className={styles.address}>
              {settings?.legalEntityName ?? "Ashtaveda Wellness LLP (Sadhna.co)"}
              <br />
              {settings?.registeredAddress ??
                "Ground Floor, Graphix Tower, A-13A, Sector 62, Noida, Uttar Pradesh – 201301"}
              <br />
              {settings?.llpin ? `LLPIN: ${settings.llpin}` : ""}
              {settings?.llpin && settings?.gstin ? " | " : ""}
              {settings?.gstin ? `GSTIN: ${settings.gstin}` : ""}
            </span>

            <div className={styles.socialIcons}>
              {socialLinks.map((soc) => {
                const platformMap: Record<
                  string,
                  "Instagram" | "Facebook" | "YouTube" | "LinkedIn" | "Pinterest"
                > = {
                  instagram: "Instagram",
                  facebook: "Facebook",
                  youtube: "YouTube",
                  linkedin: "LinkedIn",
                  pinterest: "Pinterest",
                };
                const name = platformMap[soc.platform.toLowerCase()] ?? "Instagram";
                return (
                  <a
                    key={soc.id}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Go to ${soc.href}`}
                  >
                    <span className="visually-hidden">{soc.label}</span>
                    <span className={styles.socialIconWrap} aria-hidden="true">
                      <CollectionsSocialIcon name={name} />
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
