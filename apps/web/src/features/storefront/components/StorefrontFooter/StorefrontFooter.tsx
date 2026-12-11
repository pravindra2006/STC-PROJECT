import clsx from "clsx";
import skStyles from "@/components/ui/StateFeedback/StoreSkeletons.module.css";
import { useMediaQuery } from "@/hooks/useMediaQuery";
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
  const isWide = useMediaQuery("(min-width: 750px)", true);
  const { data: shell, isPending } = useStorefrontShell();
  const settings = shell?.settings;
  const footerFacts = (shell?.trustFacts ?? []).filter(
    (tf) => tf.placement === "FOOTER",
  );
  const footerLinkGroups = (shell?.navGroups ?? [])
    .filter((g) => g.location === "FOOTER_STOREFRONT")
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const socialLinks = shell?.socialLinks ?? [];
  const signupUrl = settings?.newsletterSignupUrl ?? "";
  const whatsappUrl = settings?.whatsappUrl ?? "";
  const whatsappTrackUrl = settings?.whatsappTrackUrl ?? "";
  const supportEmailRaw = settings?.supportEmail ?? "";
  const supportEmailHref = supportEmailRaw
    ? supportEmailRaw.startsWith("mailto:")
      ? supportEmailRaw
      : `mailto:${supportEmailRaw}`
    : "";
  const supportEmailLabel = supportEmailRaw.replace(/^mailto:/, "");

  if (isPending && !shell) {
    return (
      <footer
        className={styles.footer}
        role="contentinfo"
        aria-busy="true"
        aria-label="Loading footer"
      >
        <div className={styles.inner}>
          <section className={styles.help}>
            <div
              className={styles.hi}
              style={{
                display: "grid",
                gap: 8,
                justifyItems: isWide ? "start" : "center",
              }}
            >
              <span
                className={skStyles.shimmer}
                style={{ display: "block", width: 120, height: 18 }}
              />
              <span
                className={skStyles.shimmer}
                style={{ display: "block", width: 220, height: 26 }}
              />
            </div>
            <span
              className={skStyles.shimmer}
              style={{
                display: "block",
                width: isWide ? 240 : "100%",
                height: 54,
                borderRadius: 12,
              }}
            />
            <span
              className={skStyles.shimmer}
              style={{
                display: "block",
                width: 180,
                height: 15,
                marginTop: 10,
                marginInline: isWide ? 0 : "auto",
              }}
            />
          </section>

          <div className={clsx(styles.grp, styles.facts)}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} style={{ paddingBlock: 14, display: "grid", gap: 6 }}>
                <span
                  className={skStyles.shimmer}
                  style={{ display: "block", width: "68%", height: 16 }}
                />
                <span
                  className={skStyles.shimmer}
                  style={{ display: "block", width: "86%", height: 13 }}
                />
              </div>
            ))}
          </div>

          <nav className={clsx(styles.grp, styles.links)} aria-label="Footer loading">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} style={{ paddingBlock: 14, display: "grid", gap: 10 }}>
                <span
                  className={skStyles.shimmer}
                  style={{ display: "block", width: "58%", height: 14 }}
                />
                {isWide
                  ? Array.from({ length: 4 }).map((__, j) => (
                      <span
                        key={j}
                        className={skStyles.shimmer}
                        style={{
                          display: "block",
                          width: `${62 + ((j * 9) % 24)}%`,
                          height: 13,
                        }}
                      />
                    ))
                  : null}
              </div>
            ))}
          </nav>
        </div>

        <div className={styles.bandSpacer} aria-hidden="true" />
        <div className={styles.band}>
          <span
            className={skStyles.shimmer}
            style={{
              display: "block",
              width: 140,
              height: 18,
              margin: isWide ? 0 : "0 auto 8px",
            }}
          />
          <span
            className={skStyles.shimmer}
            style={{
              display: "block",
              width: 160,
              height: 22,
              margin: isWide ? 0 : "0 auto 8px",
            }}
          />
          <span
            className={skStyles.shimmer}
            style={{
              display: "block",
              width: "min(280px, 80%)",
              height: 14,
              margin: isWide ? 0 : "0 auto",
            }}
          />
        </div>
      </footer>
    );
  }

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.inner}>
        <section className={styles.help}>
          <div className={styles.hi}>
            {settings?.footerContactEyebrow ? (
              <em>{settings.footerContactEyebrow}</em>
            ) : null}
            {settings?.footerContactHeading ? (
              <h2>{settings.footerContactHeading}</h2>
            ) : null}
          </div>
          {whatsappUrl ? (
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
                  {settings?.supportPhone ? <small>{settings.supportPhone}</small> : null}
                </span>
              </a>
            </div>
          ) : null}
          {settings?.supportHours ? (
            <p className={styles.hrs}>{settings.supportHours}</p>
          ) : null}
          <div className={styles.mini}>
            {whatsappTrackUrl ? (
              <a href={whatsappTrackUrl} target="_blank" rel="noopener noreferrer">
                <MobileTruckIcon />
                Track my order
              </a>
            ) : null}
            {supportEmailHref ? (
              <a href={supportEmailHref}>
                <MailIcon />
                {supportEmailLabel}
              </a>
            ) : null}
            {signupUrl ? (
              <a href={signupUrl} target="_blank" rel="noopener noreferrer">
                <GiftIcon />
                Sign up for updates
              </a>
            ) : null}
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
        {settings?.footerBandHeading ? <h2>{settings.footerBandHeading}</h2> : null}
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

        {(settings?.antiCounterfeitHeading || settings?.antiCounterfeitBody) ? (
          <p className={styles.warn}>
            <ShieldWarnIcon />
            <span>
              {settings.antiCounterfeitHeading ?? ""}
              {settings.antiCounterfeitHeading && settings.antiCounterfeitBody ? <br /> : null}
              {settings.antiCounterfeitBody ?? ""}
            </span>
          </p>
        ) : null}

        {settings?.mantraText ? (
          <p className={styles.mantra} lang="hi">
            <span>{settings.mantraText}</span>
          </p>
        ) : null}

        {(settings?.copyrightText || settings?.registeredAddress) ? (
          <p className={styles.legal}>
            {settings.copyrightText ?? ""}
            {settings.copyrightText && settings.registeredAddress ? <br /> : null}
            {settings.registeredAddress ?? ""}
          </p>
        ) : null}

        <p className={clsx(styles.legal, styles.legalLinks)}>
          <a href="https://stc.store/policies/terms-of-service">Terms</a> ·{" "}
          <a href="https://stc.store/policies/privacy-policy">Privacy</a> ·{" "}
          <a href="https://stc.store/pages/grievance-redressal">Grievance redressal</a>
        </p>
      </div>
    </footer>
  );
}
