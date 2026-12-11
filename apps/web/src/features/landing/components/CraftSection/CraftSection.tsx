import clsx from "clsx";
import { StoreIcon } from "@/components/icons";
import { CRAFT_PILLARS } from "../../data/landing";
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
  pillars,
  eyebrow = "What goes in, what stays out",
  heading = "Not your regular incense.",
  description = "No bamboo core, no charcoal, no shortcuts. What reaches your mandir is only the fragrance, made to be offered.",
  badgeNumber = "55,000+",
  badgeLabel = "customers ordered again",
  imageUrl = "/assets/landing/sd-home-craft.png",
}: {
  pillars?: readonly {
    id: string;
    iconKey?: string | null;
    title: string;
    description: string;
  }[];
  eyebrow?: string;
  heading?: string;
  description?: string;
  badgeNumber?: string;
  badgeLabel?: string;
  imageUrl?: string;
}) {
  const effectivePillars = pillars && pillars.length > 0 ? pillars : CRAFT_PILLARS;

  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={base["sdl-split"]}>
          <div className={base["sdl-split__m"]}>
            <img
              src={imageUrl}
              alt="Hands rolling incense paste beside sticks drying on jute trays"
              width={1400}
              height={1750}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 990px) 600px, 100vw"
              className={styles.craftImg}
            />
            <div className={styles.badge}>
              <b>{badgeNumber}</b>
              <span>{badgeLabel}</span>
            </div>
          </div>

          <div className={base["sdl-split__t"]}>
            <p className={base["sdl-eb"]}>{eyebrow}</p>
            <h2 className={base["sdl-h"]}>
              <span>{heading}</span>
            </h2>
            <p className={base["sdl-p"]}>{description}</p>
            <div className={styles.pillars}>
              {effectivePillars.map((pillar) => (
                <CraftPillarCard
                  key={pillar.id}
                  iconKey={
                    "iconKey" in pillar ? (pillar.iconKey ?? pillar.id) : pillar.id
                  }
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
