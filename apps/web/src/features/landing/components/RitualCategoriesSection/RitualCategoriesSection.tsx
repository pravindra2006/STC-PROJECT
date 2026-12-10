import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { RITUAL_CATEGORIES } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./RitualCategoriesSection.module.css";

export function RitualCategoriesSection() {
  return (
    <section className={clsx(base.sdl, base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={base["sdl-head"]}>
          <div className={base["sdl-head__t"]}>
            <p className={base["sdl-eb"]}>Shop by ritual</p>
            <h2 className={base["sdl-h"]}>Everything your pooja asks for</h2>
          </div>
          <StoreLink className={base["sdl-link"]} href="/collections">
            Shop all
          </StoreLink>
        </div>

        <div className={styles.cats}>
          {RITUAL_CATEGORIES.map((category) => (
            <StoreLink
              key={category.title}
              className={clsx(styles.cat, base["sdl-card"])}
              href={category.href}
            >
              <span className={styles.frame}>
                <span>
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
                </span>
              </span>
              <span>
                <span className={styles.name}>{category.title}</span>
                <span className={styles.meta}>{category.meta}</span>
              </span>
            </StoreLink>
          ))}
        </div>
      </div>
    </section>
  );
}
