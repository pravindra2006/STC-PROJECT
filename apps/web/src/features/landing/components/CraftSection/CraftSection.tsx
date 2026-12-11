import clsx from "clsx";
import { StoreIcon } from "@/components/icons";
import { resolveDisplayMediaUrl } from "@/lib/media";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./CraftSection.module.css";

export interface CraftPillarCardProps {
  iconKey: string;
  title: string;
  description?: string | null;
}

export function CraftPillarCard({ iconKey, title, description }: CraftPillarCardProps) {
  return (
    <div className={styles.pillar}>
      <StoreIcon name={iconKey} />
      <div>
        <b>{title}</b>
        {description ? <span>{description}</span> : null}
      </div>
    </div>
  );
}

export function CraftSection({
  pillars = [],
  eyebrow,
  heading,
  description,
  badgeNumber,
  badgeLabel,
  imageUrl,
  imageAlt,
}: {
  pillars?: readonly {
    id: string;
    iconKey?: string | null;
    title: string;
    description?: string | null;
  }[];
  eyebrow?: string;
  heading?: string;
  description?: string;
  badgeNumber?: string;
  badgeLabel?: string;
  imageUrl?: string;
  imageAlt?: string;
} = {}) {
  const resolvedImg = imageUrl ? resolveDisplayMediaUrl(imageUrl, "pages", "home") : "";

  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={base["sdl-split"]}>
          <div className={base["sdl-split__m"]}>
            {resolvedImg ? (
              <img
                src={resolvedImg}
                alt={imageAlt ?? heading ?? ""}
                width={1400}
                height={1750}
                loading="lazy"
                decoding="async"
                sizes="(min-width: 990px) 600px, 100vw"
                className={styles.craftImg}
              />
            ) : null}
            {(badgeNumber || badgeLabel) ? (
              <div className={styles.badge}>
                {badgeNumber ? <b>{badgeNumber}</b> : null}
                {badgeLabel ? <span>{badgeLabel}</span> : null}
              </div>
            ) : null}
          </div>

          <div className={base["sdl-split__t"]}>
            {eyebrow ? <p className={base["sdl-eb"]}>{eyebrow}</p> : null}
            {heading ? (
              <h2 className={base["sdl-h"]}>
                <span>{heading}</span>
              </h2>
            ) : null}
            {description ? <p className={base["sdl-p"]}>{description}</p> : null}
            <div className={styles.pillars}>
              {pillars.map((pillar) => (
                <CraftPillarCard
                  key={pillar.id}
                  iconKey={pillar.iconKey ?? "spark"}
                  title={pillar.title}
                  description={pillar.description}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
