import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { StoreLink } from "@/features/storefront";
import { SUPPORT_EMAIL, WHATSAPP_URL } from "@/features/storefront/data/navigation";
import {
  COLLECTIONS_FOOTER_COLUMNS,
  COLLECTIONS_FOOTER_SIGNUP_URL,
  COLLECTIONS_FOOTER_WHOLESALE_URL,
  COLLECTIONS_MANTRA,
  COLLECTIONS_SOCIAL_LINKS,
} from "../../data/collections";
import { CollectionArrowIcon } from "../CollectionArrowIcon";
import {
  CollectionsSocialIcon,
  FooterMailFilledIcon,
  FooterWhatsAppFilledIcon,
} from "./CollectionsFooterIcons";
import styles from "./CollectionsFooter.module.css";

export function CollectionsFooter() {
  const marqueeRef = useRef<HTMLDivElement>(null);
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
              {COLLECTIONS_MANTRA}
            </div>
            <div className={styles.scrollingText} lang="sa" aria-hidden="true">
              {COLLECTIONS_MANTRA}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.footerContainer}>
        <div className={styles.footerTopBox}>
          <div className={styles.footerNewsletter}>
            <h3>Stay Connected to Daily Pooja Essentials</h3>

            <a
              href={COLLECTIONS_FOOTER_SIGNUP_URL}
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
                href={COLLECTIONS_FOOTER_WHOLESALE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.wholesaleBtn}
              >
                Wholesale/ Bulk / B2B
              </a>
            </span>
          </div>

          <div className={styles.footerLinksGrid}>
            {COLLECTIONS_FOOTER_COLUMNS.map((column) => {
              const isOpen = Boolean(openColumnIds[column.id]);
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
                    {column.title} <span>{isOpen ? "-" : "+"}</span>
                  </button>
                  <div
                    id={`collections-footer-panel-${column.id}`}
                    className={clsx(styles.footerPanel, isOpen && styles.footerPanelOpen)}
                  >
                    <ul className={styles.footerPanelList}>
                      {column.links.map((link) => (
                        <li key={link.label}>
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
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Whatsapp Support
              </a>
            </span>

            <span className={clsx(styles.contactRow, styles.contactRowLast)}>
              <FooterMailFilledIcon className={styles.contactIcon} />
              <a className={styles.contactLinks} href={SUPPORT_EMAIL}>
                support@sadhna.co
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
                src="/assets/collections/Logo_1200_X_630_6436f73c-1e97-4ce7-a9f8-d6fe67ad947a.png"
                alt="Sadhna.co logo"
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
              Ashtaveda Wellness LLP (Sadhna.co)
              <br />
              Registered Office: Ground Floor, Graphix Tower, A-13A,
              <br />
              Sector 62, Noida, Uttar Pradesh – 201301
              <br />
              LLPIN: ACE-3936 | GSTIN: 09ACEFA1278Q1ZV
            </span>

            <div className={styles.socialIcons}>
              {COLLECTIONS_SOCIAL_LINKS.map((soc) => (
                <a
                  key={soc.name}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Go to ${soc.href}`}
                >
                  <span className="visually-hidden">{soc.name}</span>
                  <span className={styles.socialIconWrap} aria-hidden="true">
                    <CollectionsSocialIcon name={soc.name} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
