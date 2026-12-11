import clsx from "clsx";
import type { StorefrontPageSection } from "@repo/shared";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./PlacesSection.module.css";

export function PlacesSection({
  section,
}: {
  section?: StorefrontPageSection | null;
} = {}) {
  const places = section?.items ?? [];
  if (places.length === 0) return null;

  return (
    <section className={clsx(base.sdl, base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={clsx(base["sdl-head"], base["sdl-head--c"])}>
          <div className={base["sdl-head__t"]}>
            <p className={base["sdl-eb"]}>{section?.eyebrow ?? "Shop by scent"}</p>
            <h2 className={base["sdl-h"]}>
              {section?.title ?? "Every scent is a place"}
            </h2>
            <p className={base["sdl-p"]}>
              {section?.subtitle ??
                section?.description ??
                "Light a stick and the room goes somewhere. Choose where."}
            </p>
          </div>
        </div>

        <div className={styles.places}>
          {places.map((place) => {
            const name = place.titleOverride ?? place.product?.name ?? "";
            const description =
              place.descriptionOverride ?? place.product?.shortDescription ?? "";
            const href =
              place.hrefOverride ??
              place.variant?.href ??
              place.product?.href ??
              "/collections/incense-sticks";
            const imgSrc = resolveDisplayMediaUrl(
              place.imageOverrideUrl ?? place.product?.primaryImageUrl ?? "",
              "products",
              place.product?.id ?? place.id,
            );
            return (
              <StoreLink
                key={place.id}
                className={clsx(styles.place, base["sdl-card"])}
                href={href}
              >
                {imgSrc ? (
                  <img
                    src={imgSrc}
                    alt={place.imageAlt ?? name}
                    width={900}
                    height={1206}
                    loading="lazy"
                    decoding="async"
                    className={base["sdl-zoom"]}
                    sizes="(min-width: 990px) 300px, 250px"
                  />
                ) : null}
                <span className={styles.caption}>
                  <span className={clsx(base["sdl-d"], styles.title)}>{name}</span>
                  <span className={styles.desc}>{description}</span>
                  {place.ctaLabel ? (
                    <em className={styles.cta}>{place.ctaLabel}</em>
                  ) : null}
                </span>
              </StoreLink>
            );
          })}
        </div>
      </div>
    </section>
  );
}
