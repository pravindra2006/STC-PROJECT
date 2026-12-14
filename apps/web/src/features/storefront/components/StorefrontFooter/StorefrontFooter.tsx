import type { StorefrontFooterLink, StorefrontTrustFact } from "@repo/shared";
import { StoreSectionBandSkeleton } from "@/components/ui/StateFeedback";
import { useStorefrontShell } from "../../api";
import {
  BoxIcon,
  CardIcon,
  FooterWhatsAppIcon,
  MailIcon,
  ShieldWarnIcon,
  SocialIcon,
  SwapIcon,
  TruckIcon,
} from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./StorefrontFooter.module.css";

function FactIcon({ iconName }: { iconName: string | null }) {
  switch (iconName) {
    case "card":
      return <CardIcon />;
    case "swap":
      return <SwapIcon />;
    case "shipping":
      return <TruckIcon />;
    default:
      return <BoxIcon />;
  }
}

function mapSocialIcon(platform: string): "instagram" | "facebook" | "youtube" | "linkedin" | "pinterest" {
  switch (platform) {
    case "INSTAGRAM":
      return "instagram";
    case "FACEBOOK":
      return "facebook";
    case "YOUTUBE":
      return "youtube";
    case "PINTEREST":
      return "pinterest";
    default:
      return "instagram";
  }
}

function groupFooterLinks(
  links: readonly StorefrontFooterLink[],
): Array<{ title: string; items: StorefrontFooterLink[] }> {
  const map = new Map<string, StorefrontFooterLink[]>();
  for (const link of links) {
    const arr = map.get(link.columnTitle);
    if (arr) arr.push(link);
    else map.set(link.columnTitle, [link]);
  }
  return Array.from(map.entries()).map(([title, items]) => ({ title, items }));
}

export function StorefrontFooter() {
  const shellQuery = useStorefrontShell();

  if (shellQuery.isLoading || !shellQuery.data) {
    return (
      <footer className={styles.footer}>
        <StoreSectionBandSkeleton />
      </footer>
    );
  }

  const { settings, footerLinks, socialLinks, footerTrustFacts } = shellQuery.data;
  const groups = groupFooterLinks(footerLinks);

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <section className={styles.help}>
          <div className={styles.hi}>
            <em>{settings.footerContactEyebrow ?? "Namaste ji"}</em>
            <h2>We are here to help</h2>
          </div>

          <div className={styles.btns}>
            {settings.whatsappUrl ? (
              <a
                href={settings.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.waBtn}
              >
                <FooterWhatsAppIcon />
                <span>
                  Message us on WhatsApp
                  <small>{settings.supportPhone ?? "Fast reply"}</small>
                </span>
              </a>
            ) : null}

            {settings.whatsappTrackUrl ? (
              <a
                href={settings.whatsappTrackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.trackBtn}
              >
                <TruckIcon />
                <span>
                  Track my order
                  <small>{settings.deliveryWindowLabel}</small>
                </span>
              </a>
            ) : null}
          </div>

          {settings.supportHours ? <p className={styles.hrs}>{settings.supportHours}</p> : null}

          <div className={styles.mini}>
            {settings.supportEmail ? (
              <a href={`mailto:${settings.supportEmail}`}>
                <MailIcon />
                <span>{settings.supportEmail}</span>
              </a>
            ) : null}
          </div>
        </section>

        {footerTrustFacts.length > 0 ? (
          <div className={`${styles.grp} ${styles.facts}`}>
            {footerTrustFacts.map((fact: StorefrontTrustFact, idx) => (
              <details key={fact.id} open={idx === 0}>
                <summary>
                  <FactIcon iconName={fact.iconName} />
                  <span>
                    {fact.title}
                    {fact.subtitle ? <small>{fact.subtitle}</small> : null}
                  </span>
                </summary>
                {fact.subtitle ? <p>{fact.subtitle}</p> : null}
              </details>
            ))}
          </div>
        ) : null}

        {groups.length > 0 ? (
          <div className={`${styles.grp} ${styles.links}`}>
            {groups.map((grp, idx) => (
              <details key={grp.title} open={idx === 0}>
                <summary>
                  <span>{grp.title}</span>
                </summary>
                <ul>
                  {grp.items.map((link) => (
                    <li key={link.id}>
                      {link.isExternal ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer">
                          {link.label}
                        </a>
                      ) : (
                        <StoreLink href={link.href}>{link.label}</StoreLink>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        ) : null}
      </div>

      <div className={styles.bandSpacer} aria-hidden="true" />

      <div className={styles.band}>
        <h2>{settings.footerAboutHeading ?? settings.brandName}</h2>

        {socialLinks.length > 0 ? (
          <ul className={styles.soc}>
            {socialLinks.map((soc) => (
              <li key={soc.id}>
                <a
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={soc.label}
                >
                  {soc.platform === "WHATSAPP" ? (
                    <FooterWhatsAppIcon style={{ stroke: "var(--sgf-gd)" }} />
                  ) : (
                    <SocialIcon name={mapSocialIcon(soc.platform)} />
                  )}
                </a>
              </li>
            ))}
          </ul>
        ) : null}

        {settings.antiCounterfeitHeading ? (
          <div className={styles.warn}>
            <ShieldWarnIcon />
            <span>
              <strong>{settings.antiCounterfeitHeading}</strong>{" "}
              {settings.antiCounterfeitBody}
            </span>
          </div>
        ) : null}

        {settings.mantraText ? (
          <p className={styles.mantra}>
            <span>{settings.mantraText}</span>
          </p>
        ) : null}

        <p className={styles.legal}>
          {settings.copyrightText} · {settings.registeredAddress}
          {settings.gstin ? ` · GSTIN ${settings.gstin}` : ""}
        </p>
      </div>
    </footer>
  );
}
