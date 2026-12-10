import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { PERFUME_STRIP } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./PerfumeSection.module.css";

export function PerfumeSection() {
  return (
    <section
      className={clsx(base.sdl, base["sdl--black"], base["sdl--line"], base.belowFold)}
    >
      <div className={base["sdl-w"]}>
        <div className={base["sdl-split"]}>
          <div className={base["sdl-split__m"]}>
            <img
              src="/assets/landing/sd-home-kavach.png"
              alt="Kavach body perfume on black stone with copper light and drifting smoke"
              width={1400}
              height={1750}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 990px) 600px, 100vw"
              className={styles.kavachImg}
            />
          </div>

          <div className={base["sdl-split__t"]}>
            <p className={base["sdl-eb"]}>New · Body perfume</p>
            <h2 className={base["sdl-h"]}>
              <span>Six names.</span>
              <span>Six ways to step out.</span>
            </h2>
            <p className={base["sdl-p"]}>
              Alcohol-free body perfume from the house of Sadhna. Unisex, 30 ml, each
              named for what you carry out of the door.
            </p>
            <div className={base["sdl-row"]}>
              <StoreLink
                className={clsx(base["sdl-btn"], base["sdl-btn--p"])}
                href="/collections/body-perfume"
              >
                Find your scent
              </StoreLink>
              <span className={base["sdl-note"]}>₹999 a bottle</span>
            </div>
          </div>
        </div>

        <div className={styles.strip}>
          {PERFUME_STRIP.map((perfume) => (
            <StoreLink
              key={perfume.name}
              className={clsx(styles.item, base["sdl-card"])}
              href={perfume.href}
            >
              <span className={styles.thumb}>
                <img
                  src={perfume.image}
                  alt={perfume.alt}
                  width={400}
                  height={500}
                  loading="lazy"
                  decoding="async"
                  className={base["sdl-zoom"]}
                  sizes="(min-width: 990px) 180px, 132px"
                />
              </span>
              <span className={styles.titleRow}>
                <span className={clsx(base["sdl-d"], styles.name)}>{perfume.name}</span>
                <span className={styles.meaning}>{perfume.meaning}</span>
              </span>
            </StoreLink>
          ))}
        </div>
      </div>
    </section>
  );
}
