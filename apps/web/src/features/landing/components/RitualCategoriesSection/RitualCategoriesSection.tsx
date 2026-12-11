import clsx from "clsx";
import type { StorefrontCategorySummary, StorefrontPageSection } from "@repo/shared";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./RitualCategoriesSection.module.css";

type RitualCategoriesSectionProps = {
  section?: StorefrontPageSection | null;
  categories?: readonly StorefrontCategorySummary[];
};

export function RitualCategoriesSection({
  section,
  categories = [],
}: RitualCategoriesSectionProps = {}) {
  const items =
    section && section.items.length > 0
      ? section.items.map((item) => ({
          id: item.id,
          title: item.titleOverride ?? item.category?.name ?? "",
          meta: item.subtitleOverride ?? item.category?.metaLabel ?? "",
          href: item.hrefOverride ?? item.category?.href ?? "/collections",
          image: resolveDisplayMediaUrl(
            item.imageOverrideUrl ?? item.category?.imageUrl ?? "",
            "categories",
            item.category?.id ?? item.id,
          ),
          alt: item.imageAlt ?? item.titleOverride ?? item.category?.name ?? "",
        }))
      : categories.map((cat) => ({
          id: cat.id,
          title: cat.name,
          meta: cat.metaLabel ?? "",
          href: cat.href,
          image: resolveDisplayMediaUrl(cat.imageUrl, "categories", cat.id),
          alt: cat.imageAlt ?? cat.name,
        }));

  if (items.length === 0) return null;

  return (
    <section className={clsx(base.sdl, base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={base["sdl-head"]}>
          <div className={base["sdl-head__t"]}>
            {section?.eyebrow ? (
              <p className={base["sdl-eb"]}>{section.eyebrow}</p>
            ) : null}
            {section?.title ? (
              <h2 className={base["sdl-h"]}>{section.title}</h2>
            ) : null}
          </div>
          <StoreLink className={base["sdl-link"]} href="/collections">
            Shop all
          </StoreLink>
        </div>

        <div className={styles.cats}>
          {items.map((category) => (
            <StoreLink
              key={category.id}
              className={clsx(styles.cat, base["sdl-card"])}
              href={category.href}
            >
              <span className={styles.frame}>
                <span>
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.alt}
                      width={480}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className={base["sdl-zoom"]}
                      sizes="(min-width: 990px) 190px, 33vw"
                    />
                  ) : null}
                </span>
              </span>
              <span>
                <span className={styles.name}>{category.title}</span>
                {category.meta ? (
                  <span className={styles.meta}>{category.meta}</span>
                ) : null}
              </span>
            </StoreLink>
          ))}
        </div>
      </div>
    </section>
  );
}
