import clsx from "clsx";
import { useEffect, useState } from "react";
import { useStorefrontShell } from "../../api";
import {
  BoxIcon,
  CardIcon,
  FooterWhatsAppIcon,
  GiftIcon,
  MailIcon,
  MobileTruckIcon,
  ShieldWarnIcon,
  SocialIcon,
  SwapIcon,
} from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./StorefrontFooter.module.css";

const SIGNUP_URL = "https://app.powerfulform.com/share/f1xegw-fe/92300?locale=en";

function FactIcon({ icon }: { icon: string | null | undefined }) {
  switch (icon) {
    case "box":
      return <BoxIcon />;
    case "card":
      return <CardIcon />;
    case "swap":
    default:
      return <SwapIcon />;
  }
}

export function StorefrontFooter() {
  const [isWide, setIsWide] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 750px)").matches
      : true,
  );
  const { data: shell } = useStorefrontShell();
  const settings = shell?.settings;
  const footerFacts = (shell?.trustFacts ?? []).filter(
    (tf) => tf.placement === "FOOTER",
  );
  const footerLinkGroups = (shell?.navGroups ?? [])
    .filter((g) => g.location === "FOOTER_STOREFRONT")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const socialLinks = shell?.socialLinks ?? [];
  const signupUrl = settings?.newsletterSignupUrl ?? SIGNUP_URL;
  const whatsappUrl = settings?.whatsappUrl ?? "#";
  const whatsappTrackUrl = settings?.whatsappTrackUrl ?? "#";
  const supportEmailRaw = settings?.supportEmail ?? "support@sadhna.co";
  const supportEmailHref = supportEmailRaw.startsWith("mailto:")
    ? supportEmailRaw
    : `mailto:${supportEmailRaw}`;
  const supportEmailLabel = supportEmailRaw.replace(/^mailto:/, "");

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 750px)");
    const onChange = () => setIsWide(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.inner}>
        <section className={styles.help}>
          <div className={styles.hi}>
            <em>Namaste ji</em>
            <h2>We are here to help</h2>
          </div>
          <div className={styles.btns}>
            <a
              className={styles.waBtn}
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FooterWhatsAppIcon />
              <span>
                Chat on WhatsApp
                <small>{settings?.supportPhone ?? "+91 92058 09634"}</small>
              </span>
            </a>
          </div>
          <p className={styles.hrs}>
            {settings?.supportHours ?? "Open 10:00 am to 6:00 pm"}
          </p>
          <div className={styles.mini}>
            <a href={whatsappTrackUrl} target="_blank" rel="noopener noreferrer">
              <MobileTruckIcon />
              Track my order
            </a>
            <a href={supportEmailHref}>
              <MailIcon />
              {supportEmailLabel}
            </a>
            <a href={signupUrl} target="_blank" rel="noopener noreferrer">
              <GiftIcon />
              Sign up for updates
            </a>
          </div>
        </section>

        <div className={clsx(styles.grp, styles.facts)}>
          {footerFacts.map((fact) => (
            <details key={fact.id} open={isWide ? true : undefined}>
              <summary>
                <FactIcon icon={fact.iconKey} />
                <span>
                  {fact.title}
                  {fact.subtitle && <small>{fact.subtitle}</small>}
                </span>
              </summary>
              {fact.description && <p>{fact.description}</p>}
            </details>
          ))}
        </div>

        <nav className={clsx(styles.grp, styles.links)} aria-label="Footer">
          {footerLinkGroups.map((group) => {
            const links = group.columns.flatMap((c) => c.links);
            return (
              <details key={group.id} open={isWide ? true : undefined}>
                <summary>
                  <span>{group.label}</span>
                </summary>
                <ul>
                  {links.map((link) => (
                    <li
                      key={link.id}
                      className={
                        link.desktopHidden ? styles.desktopHidden : undefined
                      }
                    >
                      <StoreLink href={link.href}>{link.label}</StoreLink>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </nav>
      </div>

      <div className={styles.bandSpacer} aria-hidden="true" />

      <div className={styles.band}>
        <h2>{settings?.footerBandHeading ?? "Pooja samagri & vidhi"}</h2>
        <ul className={styles.soc}>
          {socialLinks.map((soc) => {
            const platformKey = soc.platform.toLowerCase() as
              | "instagram"
              | "facebook"
              | "youtube"
              | "linkedin"
              | "pinterest";
            return (
              <li key={soc.id}>
                <a
                  href={soc.href}
                  aria-label={soc.label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <SocialIcon name={platformKey} />
                </a>
              </li>
            );
          })}
        </ul>

        <p className={styles.warn}>
          <ShieldWarnIcon />
          <span>
            {settings?.antiCounterfeitHeading ?? "Watch out for fake websites."}
            <br />
            {settings?.antiCounterfeitBody ?? "Our only website is Sadhna.co"}
          </span>
        </p>

        <p className={styles.mantra} lang="hi">
          <span>
            {settings?.mantraText ??
              "ॐ भूर् भुवः स्वः। तत् सवितुर्वरेण्यं। भर्गो देवस्य धीमहि। धियो यो नः प्रचोदयात् ॥"}
          </span>
        </p>

        <p className={styles.legal}>
          {settings?.copyrightText ?? "© 2026 Ashtaveda Wellness LLP (Sadhna.co)"}
          {settings?.registeredAddress && (
            <>
              <br />
              {settings.registeredAddress}
            </>
          )}
        </p>

        <p className={clsx(styles.legal, styles.legalLinks)}>
          <a href="https://sadhna.co/policies/terms-of-service">Terms</a> ·{" "}
          <a href="https://sadhna.co/policies/privacy-policy">Privacy</a> ·{" "}
          <a href="https://sadhna.co/pages/grievance-redressal">Grievance redressal</a>
        </p>
      </div>
    </footer>
  );
}
