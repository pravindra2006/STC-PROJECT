import clsx from "clsx";
import { useState } from "react";
import { useInView } from "react-intersection-observer";
import { CollectionsFooterSkeleton } from "@/components/ui/StateFeedback";
import { StoreLink, useStorefrontShell } from "@/features/storefront";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { CollectionArrowIcon } from "../CollectionArrowIcon";
import {
  CollectionsSocialIcon,
  FooterMailFilledIcon,
  FooterWhatsAppFilledIcon,
} from "./CollectionsFooterIcons";
import styles from "./CollectionsFooter.module.css";

export function CollectionsFooter() {
  const { ref: marqueeRef, inView: marqueeInView } = useInView({
    threshold: 0,
    initialInView: true,
    fallbackInView: true,
  });
  const { data: shell, isPending } = useStorefrontShell();
  const settings = shell?.settings;
  const footerColumns = (shell?.navGroups ?? [])
    .filter((g) => g.location === "FOOTER_COLLECTIONS")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const socialLinks = shell?.socialLinks ?? [];
  const mantraText = settings?.mantraText ?? "";
  const signupUrl = settings?.newsletterSignupUrl ?? "";
  const wholesaleUrl = settings?.wholesaleInquiryUrl ?? "";
  const whatsappUrl = settings?.whatsappUrl ?? "";
  const supportEmailRaw = settings?.supportEmail ?? "";
  const supportEmailHref = supportEmailRaw
    ? supportEmailRaw.startsWith("mailto:")
      ? supportEmailRaw
      : `mailto:${supportEmailRaw}`
    : "";
  const supportEmailLabel = supportEmailRaw.replace(/^mailto:/, "");
  const footerLogoUrl = settings?.footerLogoUrl
    ? resolveDisplayMediaUrl(settings.footerLogoUrl, "settings", "default")
    : "";
  const [openColumnIds, setOpenColumnIds] = useState<Record<string, boolean>>({});
  const isMobile = useMediaQuery("(max-width: 768px)", false);

  const toggleColumn = (id: string) => {
    setOpenColumnIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (isPending && !shell) {
    return <CollectionsFooterSkeleton />;
  }

  return (
    <footer className={styles.customFooter} role="contentinfo">
      {mantraText ? (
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
      ) : null}

      <div className={styles.footerContainer}>
        <div className={styles.footerTopBox}>
          <div className={styles.footerNewsletter}>
            {settings?.collectionsFooterHeading ? (
              <h3>{settings.collectionsFooterHeading}</h3>
            ) : null}

            {signupUrl ? (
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
            ) : null}

            {wholesaleUrl ? (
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
            ) : null}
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
              {footerLogoUrl ? (
                <img
                  src={footerLogoUrl}
                  alt={settings?.brandName ? `${settings.brandName} logo` : "Brand logo"}
                  width={170}
                  height={100}
                  loading="lazy"
                  decoding="async"
                />
              ) : null}
            </button>
          </div>

          <div className={styles.footerAddress}>
            <p className={styles.addsPara}>Address:</p>
            <span className={styles.address}>
              {settings?.legalEntityName ?? ""}
              <br />
              {settings?.registeredAddress ?? ""}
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
