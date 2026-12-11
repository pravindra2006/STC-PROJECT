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
  const heroImg = resolveDisplayMediaUrl(
    section.desktopImageUrl ?? "/assets/landing/shri-ram-uphaar.jpg",
    "pages",
    "home",
  );

  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={styles.gift}>
          <StoreLink
            className={clsx(styles.hero, base["sdl-card"])}
            href={primaryBtn?.href ?? "/products/shri-ram-uphaar-gift-box"}
          >
            {heroImg ? (
              <img
                src={heroImg}
                alt={
                  section.desktopImageAlt ?? "Shri Ram Uphaar luxury pooja gift box"
                }
                width={967}
                height={1200}
                loading="lazy"
                decoding="async"
                className={base["sdl-zoom"]}
                sizes="(min-width: 990px) 720px, 100vw"
              />
            ) : null}
            <span className={styles.heroContent}>
              <span className={clsx(base["sdl-eb"], styles.heroEb)}>The gift box</span>
              <span className={clsx(base["sdl-d"], styles.heroTitle)}>
                Shri Ram Uphaar
              </span>
              <span>
                A luxury pooja gift box for the people who matter. ★ 4.9 from 87 reviews.
              </span>
              <span className={clsx(base["sdl-btn"], base["sdl-btn--p"], styles.heroCta)}>
                {primaryBtn?.label ?? "Gift it for ₹1,999"}
              </span>
            </span>
          </StoreLink>

          <div className={styles.side}>
            <div className={base["sdl-head__t"]}>
              <p className={base["sdl-eb"]}>
                {section.eyebrow ?? "Gifts & pooja sets"}
              </p>
              <h2 className={base["sdl-h"]}>
                {section.titleHighlight ??
                  section.title ??
                  "A pooja set for every occasion"}
              </h2>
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
                  const href =
                    item.hrefOverride ??
                    item.product?.href ??
                    "/collections/combos";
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

            {(whatsappBtn?.href || bulkWhatsappUrl) && (
              <div className={styles.bulk}>
                <span className={clsx(base["sdl-d"], styles.bulkTitle)}>
                  {section.bulkCtaTitle ?? "Gifting for your team or a wedding?"}
                </span>
                <span>
                  {section.bulkCtaDescription ??
                    "Tell us the occasion and the count, and we will put the boxes together for you."}
                </span>
                <a
                  className={clsx(base["sdl-btn"], base["sdl-btn--o"], styles.bulkBtn)}
                  href={whatsappBtn?.href ?? bulkWhatsappUrl ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {whatsappBtn?.label ?? "Plan bulk gifting on WhatsApp"}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
