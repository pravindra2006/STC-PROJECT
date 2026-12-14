import type {
  StorefrontCategoryFilter,
  StorefrontHomeSectionConfig,
} from "@repo/shared";
import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./RitualCategoriesSection.module.css";

export function RitualCategoriesSection({
  sectionConfig,
  categories,
}: {
  sectionConfig?: StorefrontHomeSectionConfig;
  categories: StorefrontCategoryFilter[];
}) {
  if (sectionConfig?.isVisible === false || categories.length === 0) return null;

  return (
    <section className={base.sdl}>
      <div className={base["sdl-w"]}>
        <header className={base["sdl-head"]}>
          <div className={base["sdl-head__t"]}>
            {sectionConfig?.eyebrow ? (
              <p className={base["sdl-eb"]}>{sectionConfig.eyebrow}</p>
            ) : null}
            <h2 className={base["sdl-h"]}>
              {sectionConfig?.heading ?? "Every incense stick, sorted by how you burn"}
            </h2>
            {sectionConfig?.subtitle ? (
              <p className={base["sdl-p"]}>{sectionConfig.subtitle}</p>
            ) : null}
          </div>
          {sectionConfig?.ctaLabel && sectionConfig?.ctaHref ? (
            <StoreLink href={sectionConfig.ctaHref} className={base["sdl-link"]}>
              {sectionConfig.ctaLabel} →
            </StoreLink>
          ) : null}
        </header>

        <div className={styles.cats}>
          {categories.map((cat) => (
            <StoreLink
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.slug)}`}
              className={clsx(styles.cat, base["sdl-card"])}
            >
              <span className={styles.frame}>
                <span>
                  {cat.imageUrl ? (
                    <img
                      src={resolveDisplayMediaUrl(cat.imageUrl)}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className={base["sdl-zoom"]}
                    />
                  ) : null}
                </span>
              </span>
              <span className={styles.name}>
                {cat.name}
                {cat.hindiName ? ` · ${cat.hindiName}` : ""}
              </span>
              <span className={styles.meta}>
                {cat.productCount} {cat.productCount === 1 ? "scent" : "scents"}
              </span>
            </StoreLink>
          ))}
        </div>
      </div>
    </section>
  );
}
