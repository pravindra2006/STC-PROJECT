import type { StorefrontHomeSectionConfig, StorefrontTrustFact } from "@repo/shared";
import clsx from "clsx";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./CraftSection.module.css";

function PillarIcon({ iconName }: { iconName: string | null }) {
  switch (iconName) {
    case "charcoal":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M5 19L19 5M9 12a3 3 0 0 0 6 0" />
        </svg>
      );
    case "floral":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4c2 2.5 2 5 0 7-2-2-2-4.5 0-7zM12 13c2 2.5 2 5 0 7-2-2-2-4.5 0-7zM4 12c2.5-2 5-2 7 0-2 2-4.5 2-7 0zM13 12c2.5-2 5-2 7 0-2 2-4.5 2-7 0z" />
        </svg>
      );
    case "flame":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3c2.5 3.5 5 6.5 5 10a5 5 0 1 1-10 0c0-3.5 2.5-6.5 5-10z" />
        </svg>
      );
    case "shipping":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
          <circle cx="7" cy="18" r="1.7" />
          <circle cx="17.5" cy="18" r="1.7" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4l2.2 4.8 5.2.7-3.8 3.6.9 5.2-4.5-2.5-4.5 2.5.9-5.2L4.6 9.5l5.2-.7z" />
        </svg>
      );
  }
}

export function CraftSection({
  sectionConfig,
  pillars,
  imageUrl,
}: {
  sectionConfig?: StorefrontHomeSectionConfig;
  pillars: StorefrontTrustFact[];
  imageUrl?: string | null;
}) {
  if (sectionConfig?.isVisible === false || pillars.length === 0) return null;

  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={base["sdl-split"]}>
          <div className={base["sdl-split__m"]}>
            {imageUrl ? (
              <img
                src={resolveDisplayMediaUrl(imageUrl)}
                alt={sectionConfig?.heading ?? "Hand-rolled bamboo-less incense craft"}
                className={styles.craftImg}
                loading="lazy"
                decoding="async"
              />
            ) : null}
            <div className={styles.badge}>
              <b>100%</b>
              <span>Bamboo-Less &amp; Charcoal-Free</span>
            </div>
          </div>

          <div className={base["sdl-split__t"]}>
            {sectionConfig?.eyebrow ? (
              <p className={base["sdl-eb"]}>{sectionConfig.eyebrow}</p>
            ) : null}
            <h2 className={base["sdl-h"]}>
              {sectionConfig?.heading ?? "Why ours smells like nature, never soot"}
            </h2>
            {sectionConfig?.subtitle ? (
              <p className={base["sdl-p"]}>{sectionConfig.subtitle}</p>
            ) : null}

            <div className={styles.pillars}>
              {pillars.map((pillar) => (
                <div key={pillar.id} className={styles.pillar}>
                  <PillarIcon iconName={pillar.iconName} />
                  <div>
                    <b>{pillar.title}</b>
                    {pillar.subtitle ? <span>{pillar.subtitle}</span> : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
