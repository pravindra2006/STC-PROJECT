import clsx from "clsx";
import type { StorefrontPageSection } from "@repo/shared";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./PerfumeSection.module.css";

export function PerfumeSection({
  section,
}: {
  section?: StorefrontPageSection | null;
} = {}) {
  if (!section) return null;

  const ctaBtn = section.buttons[0];
  const imgUrl = resolveDisplayMediaUrl(
    section.desktopImageUrl ?? "/assets/landing/sd-home-kavach.png",
    "pages",
    "home",
  );

  return (
    <section
      className={clsx(base.sdl, base["sdl--black"], base["sdl--line"], base.belowFold)}
    >
      <div className={base["sdl-w"]}>
        <div className={base["sdl-split"]}>
          <div className={base["sdl-split__m"]}>
            <img
              src={imgUrl}
              alt={
                section.desktopImageAlt ??
                "Kavach body perfume on black stone with copper light and drifting smoke"
              }
              width={1400}
              height={1750}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 990px) 600px, 100vw"
              className={styles.kavachImg}
            />
          </div>

          <div className={base["sdl-split__t"]}>
            {section.eyebrow && (
              <p className={base["sdl-eb"]}>{section.eyebrow}</p>
            )}
            <h2 className={base["sdl-h"]}>
              {section.title && <span>{section.title}</span>}
              {section.titleHighlight && <span>{section.titleHighlight}</span>}
            </h2>
            {(section.description || section.subtitle) && (
              <p className={base["sdl-p"]}>
                {section.description ?? section.subtitle}
              </p>
            )}
            <div className={base["sdl-row"]}>
              <StoreLink
                className={clsx(base["sdl-btn"], base["sdl-btn--p"])}
                href={ctaBtn?.href ?? "/collections/body-perfume"}
              >
                {ctaBtn?.label ?? "Find your scent"}
              </StoreLink>
              <span className={base["sdl-note"]}>
                {section.footnote ?? "₹999 a bottle"}
              </span>
            </div>
          </div>
        </div>

        {section.items.length > 0 && (
          <div className={styles.strip}>
            {section.items.map((item) => {
              const name = item.titleOverride ?? item.product?.name ?? "";
              const meaning =
                item.subtitleOverride ?? item.product?.meaning ?? "";
              const href =
                item.hrefOverride ??
                item.product?.href ??
                "/collections/body-perfume";
              const thumb = resolveDisplayMediaUrl(
                item.imageOverrideUrl ?? item.product?.primaryImageUrl ?? "",
                "products",
                item.product?.id ?? item.id,
              );
              return (
                <StoreLink
                  key={item.id}
                  className={clsx(styles.item, base["sdl-card"])}
                  href={href}
                >
                  <span className={styles.thumb}>
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={item.imageAlt ?? name}
                        width={400}
                        height={500}
                        loading="lazy"
                        decoding="async"
                        className={base["sdl-zoom"]}
                        sizes="(min-width: 990px) 180px, 132px"
                      />
                    ) : null}
                  </span>
                  <span className={styles.titleRow}>
                    <span className={clsx(base["sdl-d"], styles.name)}>
                      {name}
                    </span>
                    {meaning ? (
                      <span className={styles.meaning}>{meaning}</span>
                    ) : null}
                  </span>
                </StoreLink>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
