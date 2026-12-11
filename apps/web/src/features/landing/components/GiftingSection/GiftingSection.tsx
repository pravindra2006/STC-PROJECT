import clsx from "clsx";
import type { StorefrontPageSection } from "@repo/shared";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./GiftingSection.module.css";

export function GiftingSection({
  section,
  bulkWhatsappUrl,
}: {
  section?: StorefrontPageSection | null;
  bulkWhatsappUrl?: string | null;
} = {}) {
  if (!section) return null;

  const primaryBtn = section.buttons[0];
  const whatsappBtn = section.buttons.find((b) => b.actionType === "WHATSAPP");
  const heroImg = section.desktopImageUrl
    ? resolveDisplayMediaUrl(section.desktopImageUrl, "pages", "home")
    : "";

  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={styles.gift}>
          {primaryBtn ? (
            <StoreLink
              className={clsx(styles.hero, base["sdl-card"])}
              href={primaryBtn.href}
            >
              {heroImg ? (
                <img
                  src={heroImg}
                  alt={section.desktopImageAlt ?? section.title ?? ""}
                  width={967}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  className={base["sdl-zoom"]}
                  sizes="(min-width: 990px) 720px, 100vw"
                />
              ) : null}
              <span className={styles.heroContent}>
                {section.eyebrow ? (
                  <span className={clsx(base["sdl-eb"], styles.heroEb)}>
                    {section.eyebrow}
                  </span>
                ) : null}
                {section.title ? (
                  <span className={clsx(base["sdl-d"], styles.heroTitle)}>
                    {section.title}
                  </span>
                ) : null}
                {section.subtitle ? <span>{section.subtitle}</span> : null}
                <span className={clsx(base["sdl-btn"], base["sdl-btn--p"], styles.heroCta)}>
                  {primaryBtn.label}
                </span>
              </span>
            </StoreLink>
          ) : null}

          <div className={styles.side}>
            <div className={base["sdl-head__t"]}>
              {section.eyebrow ? (
                <p className={base["sdl-eb"]}>{section.eyebrow}</p>
              ) : null}
              {(section.titleHighlight || section.title) ? (
                <h2 className={base["sdl-h"]}>
                  {section.titleHighlight ?? section.title}
                </h2>
              ) : null}
            </div>

            {section.items.length > 0 && (
              <div className={styles.list}>
                {section.items.map((item) => {
                  const title = item.titleOverride ?? item.product?.name ?? "";
                  const subtitle =
                    item.subtitleOverride ?? item.product?.shortDescription ?? "";
                  const price =
                    item.badgeOverride ??
                    (item.product ? `₹${item.product.price}` : "");
                  const href = item.hrefOverride ?? item.product?.href ?? "#";
                  const thumb = resolveDisplayMediaUrl(
                    item.imageOverrideUrl ?? item.product?.primaryImageUrl ?? "",
                    "products",
                    item.product?.id ?? item.id,
                  );
                  return (
                    <StoreLink key={item.id} className={styles.item} href={href}>
                      {thumb ? (
                        <img
                          src={thumb}
                          alt=""
                          width={200}
                          height={250}
                          loading="lazy"
                          decoding="async"
                          sizes="76px"
                        />
                      ) : null}
                      <span className={styles.itemText}>
                        <span className={clsx(base["sdl-d"], styles.itemTitle)}>
                          {title}
                        </span>
                        <span>{subtitle}</span>
                      </span>
                      {price ? (
                        <span className={styles.itemPrice}>{price}</span>
                      ) : null}
                    </StoreLink>
                  );
                })}
              </div>
            )}

            {(whatsappBtn?.href || bulkWhatsappUrl) ? (
              <div className={styles.bulk}>
                {section.bulkCtaTitle ? (
                  <span className={clsx(base["sdl-d"], styles.bulkTitle)}>
                    {section.bulkCtaTitle}
                  </span>
                ) : null}
                {section.bulkCtaDescription ? (
                  <span>{section.bulkCtaDescription}</span>
                ) : null}
                {whatsappBtn?.label ? (
                  <a
                    className={clsx(base["sdl-btn"], base["sdl-btn--o"], styles.bulkBtn)}
                    href={whatsappBtn.href ?? bulkWhatsappUrl ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {whatsappBtn.label}
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
