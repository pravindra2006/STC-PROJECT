import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { SCENT_PLACES } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./PlacesSection.module.css";

export function PlacesSection() {
  return (
    <section className={clsx(base.sdl, base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={clsx(base["sdl-head"], base["sdl-head--c"])}>
          <div className={base["sdl-head__t"]}>
            <p className={base["sdl-eb"]}>Shop by scent</p>
            <h2 className={base["sdl-h"]}>Every scent is a place</h2>
            <p className={base["sdl-p"]}>
              Light a stick and the room goes somewhere. Choose where.
            </p>
          </div>
        </div>

        <div className={styles.places}>
          {SCENT_PLACES.map((place) => (
            <StoreLink
              key={place.name}
              className={clsx(styles.place, base["sdl-card"])}
              href={place.href}
            >
              <img
                src={place.image}
                alt={place.alt}
                width={900}
                height={1206}
                loading="lazy"
                decoding="async"
                className={base["sdl-zoom"]}
                sizes="(min-width: 990px) 300px, 250px"
              />
              <span className={styles.caption}>
                <span className={clsx(base["sdl-d"], styles.title)}>{place.name}</span>
                <span className={styles.desc}>{place.description}</span>
                <em className={styles.cta}>{place.ctaLabel}</em>
              </span>
            </StoreLink>
          ))}
        </div>
      </div>
    </section>
  );
}
