import type {
  StorefrontHomeSectionConfig,
  StorefrontScentPlace,
} from "@repo/shared";
import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./PlacesSection.module.css";

export function PlacesSection({
  sectionConfig,
  places,
}: {
  sectionConfig?: StorefrontHomeSectionConfig;
  places: StorefrontScentPlace[];
}) {
  if (sectionConfig?.isVisible === false || places.length === 0) return null;

  return (
    <section className={clsx(base.sdl, base.belowFold)}>
      <div className={base["sdl-w"]}>
        <header className={clsx(base["sdl-head"], base["sdl-head--c"])}>
          <div className={base["sdl-head__t"]}>
            {sectionConfig?.eyebrow ? (
              <p className={base["sdl-eb"]}>{sectionConfig.eyebrow}</p>
            ) : null}
            <h2 className={base["sdl-h"]}>{sectionConfig?.heading ?? "Where STC belongs"}</h2>
            {sectionConfig?.subtitle ? (
              <p className={base["sdl-p"]}>{sectionConfig.subtitle}</p>
            ) : null}
          </div>
        </header>

        <div className={styles.places}>
          {places.map((place) => (
            <StoreLink
              key={place.id}
              href={place.linkHref}
              className={clsx(styles.place, base["sdl-card"])}
            >
              <img
                src={resolveDisplayMediaUrl(place.imageUrl)}
                alt={place.title}
                loading="lazy"
                decoding="async"
                className={base["sdl-zoom"]}
              />
              <span className={styles.caption}>
                <span className={clsx(base["sdl-d"], styles.title)}>{place.title}</span>
                <span className={styles.desc}>{place.description}</span>
                {place.scentLabel ? (
                  <em className={styles.cta}>{place.scentLabel} →</em>
                ) : null}
              </span>
            </StoreLink>
          ))}
        </div>
      </div>
    </section>
  );
}
