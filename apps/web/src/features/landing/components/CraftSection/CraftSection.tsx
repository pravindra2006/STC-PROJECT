import clsx from "clsx";
import { CRAFT_PILLARS } from "../../data/landing";
import type { CraftPillar } from "../../types";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./CraftSection.module.css";

function PillarIcon({ id }: { id: CraftPillar["id"] }) {
  switch (id) {
    case "bambooless":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 29V13" />
          <path d="M16 10c-2-2 2-3 0-5" />
          <path d="M10 29h12" />
        </svg>
      );
    case "charcoal":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 6l7 18H9z" />
          <path d="M7 27h18" />
        </svg>
      );
    case "ifra":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 4c4 6 7 10 7 14a7 7 0 0 1-14 0c0-4 3-8 7-14z" />
          <path d="M13 19l2 2 4-4" />
        </svg>
      );
    case "sundried":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="5.5" />
          <path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" />
        </svg>
      );
    case "alcohol":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M7 25C7 14 14 7 26 6c-1 12-8 19-19 19z" />
          <path d="M7 25l9-9" />
        </svg>
      );
    case "shipping":
      return (
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M4 9h15v13H4z" />
          <path d="M19 13h5l4 4v5h-9" />
          <circle cx="9" cy="24" r="2.2" />
          <circle cx="23" cy="24" r="2.2" />
        </svg>
      );
  }
}

export function CraftSection() {
  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={base["sdl-split"]}>
          <div className={base["sdl-split__m"]}>
            <img
              src="/assets/landing/sd-home-craft.png"
              alt="Hands rolling incense paste beside sticks drying on jute trays"
              width={1400}
              height={1750}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 990px) 600px, 100vw"
              className={styles.craftImg}
            />
            <div className={styles.badge}>
              <b>55,000+</b>
              <span>customers ordered again</span>
            </div>
          </div>

          <div className={base["sdl-split__t"]}>
            <p className={base["sdl-eb"]}>What goes in, what stays out</p>
            <h2 className={base["sdl-h"]}>
              <span>Not your regular incense.</span>
            </h2>
            <p className={base["sdl-p"]}>
              No bamboo core, no charcoal, no shortcuts. What reaches your mandir is only
              the fragrance, made to be offered.
            </p>
            <div className={styles.pillars}>
              {CRAFT_PILLARS.map((pillar) => (
                <div key={pillar.id} className={styles.pillar}>
                  <PillarIcon id={pillar.id} />
                  <div>
                    <b>{pillar.title}</b>
                    <span>{pillar.description}</span>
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
