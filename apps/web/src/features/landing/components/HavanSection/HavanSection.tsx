import clsx from "clsx";
import type { StorefrontPageSection } from "@repo/shared";
import { StoreLink } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./HavanSection.module.css";

export function HavanSection({
  section,
}: {
  section?: StorefrontPageSection | null;
} = {}) {
  if (!section) return null;

  const btn = section.buttons[0];
  const imgUrl = resolveDisplayMediaUrl(
    section.desktopImageUrl ?? "/assets/landing/sd-home-havan.png",
    "pages",
    "home",
  );

  return (
    <section
      className={clsx(base.sdl, base["sdl--raised"], base["sdl--line"], base.belowFold)}
    >
      <div className={base["sdl-w"]}>
        <div className={clsx(base["sdl-split"], base["sdl-split--rev"])}>
          <div className={clsx(base["sdl-split__m"], base["sdl-split__m--arch"])}>
            <img
              src={imgUrl}
              alt={
                section.desktopImageAlt ??
                "A havan cup smouldering in its ceramic holder on a brass thali with marigolds and a diya"
              }
              width={1400}
              height={1750}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 990px) 600px, 100vw"
              className={styles.havanImg}
            />
          </div>

          <div className={base["sdl-split__t"]}>
            {section.eyebrow && (
              <p className={base["sdl-eb"]}>{section.eyebrow}</p>
            )}
            <h2 className={base["sdl-h"]}>
              {section.title && <span>{section.title}</span>}
              {section.titleHighlight && <span>{section.titleHighlight}</span>}
            </h2>
            {section.description && (
              <p className={base["sdl-p"]}>{section.description}</p>
            )}
            {section.bulletPoints.length > 0 && (
              <ul className={styles.pts}>
                {section.bulletPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
            <div className={base["sdl-row"]}>
              {btn && (
                <StoreLink
                  className={clsx(base["sdl-btn"], base["sdl-btn--p"])}
                  href={btn.href}
                >
                  {btn.label}
                </StoreLink>
              )}
              {section.footnote ? (
                <span className={base["sdl-note"]}>{section.footnote}</span>
              ) : (
                <span className={base["sdl-note"]}>Under ₹22 a havan</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
