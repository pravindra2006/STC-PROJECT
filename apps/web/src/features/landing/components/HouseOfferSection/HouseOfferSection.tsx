import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { ANY_THREE_OFFER_URL } from "@/features/storefront/data/navigation";
import { OFFER_STATS } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./HouseOfferSection.module.css";

export function HouseOfferSection() {
  return (
    <section
      className={clsx(base.sdl, base["sdl--deep"], base["sdl--line"], base.belowFold)}
    >
      <div className={base["sdl-w"]}>
        <div className={base["sdl-split"]}>
          <div className={base["sdl-split__m"]}>
            <img
              src="/assets/landing/sd-home-offer.png"
              alt="Chandan, Mogra and Gulaab refill packs with a Chandan attar spray"
              width={1400}
              height={1750}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 990px) 600px, 100vw"
              className={styles.offerImg}
            />
          </div>

          <div className={base["sdl-split__t"]}>
            <span className={base["sdl-pill"]}>The house favourite</span>
            <h2 className={base["sdl-h"]}>
              <span>Pick any three scents.</span>
              <span>The attar is on us.</span>
            </h2>
            <p className={base["sdl-p"]}>
              Choose three refill packs from twelve scents. A Chandan attar spray and two
              ceramic stands come free in the box.
            </p>
            <div className={styles.stats}>
              {OFFER_STATS.map((stat) => (
                <div key={stat.label} className={styles.stat}>
                  <b>{stat.value}</b>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
            <div className={base["sdl-row"]}>
              <StoreLink
                className={clsx(base["sdl-btn"], base["sdl-btn--p"])}
                href={ANY_THREE_OFFER_URL}
              >
                Build my set
              </StoreLink>
              <span className={base["sdl-note"]}>
                Free attar spray + 2 stands included
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
