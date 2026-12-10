import clsx from "clsx";
import { useEffect, useState } from "react";
import {
  FOOTER_FACTS,
  FOOTER_LINK_GROUPS,
  SOCIAL_LINKS,
  SUPPORT_EMAIL,
  WHATSAPP_TRACK_URL,
  WHATSAPP_URL,
} from "../../data/navigation";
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

function FactIcon({ icon }: { icon: "box" | "card" | "swap" }) {
  switch (icon) {
    case "box":
      return <BoxIcon />;
    case "card":
      return <CardIcon />;
    case "swap":
      return <SwapIcon />;
  }
}

export function StorefrontFooter() {
  const [isWide, setIsWide] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 750px)").matches
      : true,
  );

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
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FooterWhatsAppIcon />
              <span>
                Chat on WhatsApp
                <small>+91 92058 09634</small>
              </span>
            </a>
          </div>
          <p className={styles.hrs}>Open 10:00 am to 6:00 pm</p>
          <div className={styles.mini}>
            <a href={WHATSAPP_TRACK_URL} target="_blank" rel="noopener noreferrer">
              <MobileTruckIcon />
              Track my order
            </a>
            <a href={SUPPORT_EMAIL}>
              <MailIcon />
              support@sadhna.co
            </a>
            <a href={SIGNUP_URL} target="_blank" rel="noopener noreferrer">
              <GiftIcon />
              Sign up for updates
            </a>
          </div>
        </section>

        <div className={clsx(styles.grp, styles.facts)}>
          {FOOTER_FACTS.map((fact) => (
            <details key={fact.id} open={isWide ? true : undefined}>
              <summary>
                <FactIcon icon={fact.icon} />
                <span>
                  {fact.title}
                  <small>{fact.subtitle}</small>
                </span>
              </summary>
              <p>{fact.body}</p>
            </details>
          ))}
        </div>

        <nav className={clsx(styles.grp, styles.links)} aria-label="Footer">
          {FOOTER_LINK_GROUPS.map((group) => (
            <details key={group.id} open={isWide ? true : undefined}>
              <summary>
                <span>{group.title}</span>
              </summary>
              <ul>
                {group.links.map((link) => (
                  <li
                    key={link.label}
                    className={
                      "desktopHidden" in link && link.desktopHidden
                        ? styles.desktopHidden
                        : undefined
                    }
                  >
                    <StoreLink href={link.href}>{link.label}</StoreLink>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </nav>
      </div>

      <div className={styles.bandSpacer} aria-hidden="true" />

      <div className={styles.band}>
        <h2>Pooja samagri &amp; vidhi</h2>
        <ul className={styles.soc}>
          {SOCIAL_LINKS.map((soc) => (
            <li key={soc.name}>
              <a
                href={soc.href}
                aria-label={soc.name}
                target="_blank"
                rel="noopener noreferrer"
              >
                <SocialIcon name={soc.icon} />
              </a>
            </li>
          ))}
        </ul>

        <p className={styles.warn}>
          <ShieldWarnIcon />
          <span>
            Watch out for fake websites.
            <br />
            Our only website is <b>Sadhna.co</b>
          </span>
        </p>

        <p className={styles.mantra} lang="hi">
          <span>ॐ भूर् भुवः स्वः। तत् सवितुर्वरेण्यं।</span>{" "}
          <span>भर्गो देवस्य धीमहि। धियो यो नः प्रचोदयात् ॥</span>
        </p>

        <p className={styles.legal}>
          © 2026 Ashtaveda Wellness LLP (Sadhna.co)
          <br />
          A13A/1, Ground Floor, Sector 62, Noida, Uttar Pradesh – 201301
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
