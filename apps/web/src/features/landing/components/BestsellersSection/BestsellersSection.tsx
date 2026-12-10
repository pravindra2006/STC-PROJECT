import clsx from "clsx";
import { StarIcon, StoreLink } from "@/features/storefront";
import { useUiStore } from "@/stores/ui.store";
import { BESTSELLER_PRODUCTS } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./BestsellersSection.module.css";

export function BestsellersSection() {
  const addToCart = useUiStore((s) => s.addToCart);

  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={base["sdl-head"]}>
          <div className={base["sdl-head__t"]}>
            <p className={base["sdl-eb"]}>Most loved</p>
            <h2 className={base["sdl-h"]}>Chosen again and again</h2>
          </div>
          <StoreLink
            className={base["sdl-link"]}
            href="https://sadhna.co/collections/bestseller"
          >
            View all bestsellers
          </StoreLink>
        </div>

        <div className={styles.grid}>
          {BESTSELLER_PRODUCTS.map((product) => (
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
                    <span className={styles.unit}>{product.unitLabel}</span>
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
