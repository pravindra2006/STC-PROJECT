import type {
  StorefrontHomeSectionConfig,
  StorefrontProductCard,
} from "@repo/shared";
import { formatInr } from "@repo/shared";
import clsx from "clsx";
import { StarIcon, StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./BestsellersSection.module.css";

export function BestsellersSection({
  sectionConfig,
  products,
}: {
  sectionConfig?: StorefrontHomeSectionConfig;
  products: StorefrontProductCard[];
}) {
  const addToCart = useUiStore((s) => s.addToCart);

  if (sectionConfig?.isVisible === false || products.length === 0) return null;

  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <header className={base["sdl-head"]}>
          <div className={base["sdl-head__t"]}>
            {sectionConfig?.eyebrow ? (
              <p className={base["sdl-eb"]}>{sectionConfig.eyebrow}</p>
            ) : null}
            <h2 className={base["sdl-h"]}>
              {sectionConfig?.heading ?? "Reordered incense favourites"}
            </h2>
          </div>
          <StoreLink
            href={sectionConfig?.ctaHref ?? "/products"}
            className={base["sdl-link"]}
          >
            {sectionConfig?.ctaLabel ?? "See All Scents"} →
          </StoreLink>
        </header>

        <div className={styles.grid}>
          {products.map((product) => {
            const defaultVariant =
              product.variants.find((v) => v.isDefault) ?? product.variants[0];
            if (!defaultVariant) return null;

            return (
              <article key={product.id} className={clsx(styles.card, base["sdl-card"])}>
                <StoreLink href={`/products/${product.slug}`} className={styles.imgBox}>
                  <img
                    src={resolveDisplayMediaUrl(product.primaryImage)}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className={base["sdl-zoom"]}
                  />
                  {product.badge ? <span className={styles.tag}>{product.badge}</span> : null}
                </StoreLink>

                <div className={styles.body}>
                  <div className={styles.rating}>
                    <StarIcon className={clsx(base["sdl-star"], styles.ratingStar)} />
                    <span>
                      {product.ratingAvg.toFixed(1)} ({product.ratingCount.toLocaleString("en-IN")})
                    </span>
                  </div>

                  <h3>
                    <StoreLink href={`/products/${product.slug}`}>
                      {product.shortTitle ?? product.name}
                    </StoreLink>
                  </h3>

                  <p className={styles.meta}>
                    {product.subtitle ?? product.scentGroup ?? "Bamboo-less incense"}
                  </p>

                  <div className={styles.foot}>
                    <div>
                      <span className={styles.price}>{formatInr(defaultVariant.price)}</span>
                      <span className={styles.unit}>{defaultVariant.title}</span>
                    </div>
                    <button
                      type="button"
                      className={styles.addBtn}
                      onClick={() =>
                        addToCart({
                          id: defaultVariant.id,
                          productId: product.id,
                          slug: product.slug,
                          title: product.name,
                          variantTitle: defaultVariant.title,
                          price: defaultVariant.price,
                          image: product.primaryImage,
                        })
                      }
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
