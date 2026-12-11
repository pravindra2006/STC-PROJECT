import clsx from "clsx";
import type { StorefrontPageSection, StorefrontProductSummary } from "@repo/shared";
import { StarIcon, StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import { useUiStore } from "@/stores/ui.store";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./BestsellersSection.module.css";

type BestsellersSectionProps = {
  section?: StorefrontPageSection | null;
  products?: readonly StorefrontProductSummary[];
};

export function BestsellersSection({
  section,
  products = [],
}: BestsellersSectionProps = {}) {
  const addToCart = useUiStore((s) => s.addToCart);

  const cards =
    section && section.items.length > 0
      ? section.items
          .map((item) => {
            const p = item.product;
            const v = item.variant ?? p?.variants.find((vr) => vr.isDefault) ?? p?.variants[0];
            if (!p) return null;
            const price = v?.price ?? p.price;
            const image = resolveDisplayMediaUrl(
              item.imageOverrideUrl ?? v?.imageUrl ?? p.primaryImageUrl,
              "products",
              p.id,
            );
            return {
              id: v?.id ?? p.id,
              title: item.titleOverride ?? p.name,
              meta: item.subtitleOverride ?? v?.label ?? p.shortDescription,
              tag: item.badgeOverride ?? p.badgeTag,
              rating: p.rating.toFixed(1),
              reviewsCount: p.reviewCount,
              price,
              compareAtPrice: v?.compareAtPrice ?? p.compareAtPrice ?? undefined,
              priceFormatted: `₹${price.toLocaleString("en-IN")}`,
              unitLabel: item.ctaLabel ?? v?.pricePerUnitLabel ?? "",
              href: item.hrefOverride ?? v?.href ?? p.href,
              image,
              refillScent: v?.refillScentName ?? undefined,
              isPerfume: p.isPerfume,
            };
          })
          .filter((x): x is NonNullable<typeof x> => x !== null)
      : products.map((p) => {
          const v = p.variants.find((vr) => vr.isDefault) ?? p.variants[0];
          const price = v?.price ?? p.price;
          return {
            id: v?.id ?? p.id,
            title: p.name,
            meta: v?.label ?? p.shortDescription,
            tag: p.badgeTag,
            rating: p.rating.toFixed(1),
            reviewsCount: p.reviewCount,
            price,
            compareAtPrice: v?.compareAtPrice ?? p.compareAtPrice ?? undefined,
            priceFormatted: `₹${price.toLocaleString("en-IN")}`,
            unitLabel: v?.pricePerUnitLabel ?? "",
            href: v?.href ?? p.href,
            image: resolveDisplayMediaUrl(p.primaryImageUrl, "products", p.id),
            refillScent: v?.refillScentName ?? undefined,
            isPerfume: p.isPerfume,
          };
        });

  if (cards.length === 0) return null;

  const viewAllBtn = section?.buttons[0];

  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={base["sdl-head"]}>
          <div className={base["sdl-head__t"]}>
            <p className={base["sdl-eb"]}>{section?.eyebrow ?? "Most loved"}</p>
            <h2 className={base["sdl-h"]}>
              {section?.title ?? "Chosen again and again"}
            </h2>
          </div>
          <StoreLink
            className={base["sdl-link"]}
            href={viewAllBtn?.href ?? "/collections/bestseller"}
          >
            {viewAllBtn?.label ?? "View all bestsellers"}
          </StoreLink>
        </div>

        <div className={styles.grid}>
          {cards.map((product) => (
            <article key={product.id} className={clsx(styles.card, base["sdl-card"])}>
              <StoreLink
                className={styles.imgBox}
                href={product.href}
                tabIndex={-1}
                aria-hidden="true"
              >
                <img
                  src={product.image}
                  alt=""
                  width={800}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                  className={base["sdl-zoom"]}
                  sizes="(min-width: 990px) 300px, 50vw"
                />
                {product.tag ? <span className={styles.tag}>{product.tag}</span> : null}
              </StoreLink>

              <div className={styles.body}>
                <div className={styles.rating}>
                  <StarIcon className={clsx(base["sdl-star"], styles.ratingStar)} />
                  <strong>{product.rating}</strong>
                  <span>· {product.reviewsCount} reviews</span>
                </div>

                <h3>
                  <StoreLink href={product.href}>{product.title}</StoreLink>
                </h3>
                <p className={styles.meta}>{product.meta}</p>

                <div className={styles.foot}>
                  <div>
                    <span className={styles.price}>{product.priceFormatted}</span>
                    {product.unitLabel ? (
                      <span className={styles.unit}>{product.unitLabel}</span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className={styles.addBtn}
                    aria-label={`Add: ${product.title}`}
                    onClick={() =>
                      addToCart({
                        id: product.id,
                        title: product.title,
                        subtitle: product.meta,
                        price: product.price,
                        compareAtPrice: product.compareAtPrice,
                        image: product.image,
                        rating: product.rating,
                        href: product.href,
                        refillScent: product.refillScent,
                        isPerfume: product.isPerfume,
                      })
                    }
                  >
                    Add
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
