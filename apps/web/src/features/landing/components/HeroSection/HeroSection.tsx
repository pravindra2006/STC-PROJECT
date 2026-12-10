import clsx from "clsx";
import { StarIcon, StoreLink } from "@/features/storefront";
import { ANY_THREE_OFFER_URL } from "@/features/storefront/data/navigation";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./HeroSection.module.css";

export function HeroSection() {
  return (
    <section
      className={clsx(base.sdl, base["sdl--deep"], styles.hero)}
      aria-labelledby="sdl-hero-heading"
    >
      <div className={styles.img}>
        <picture>
          <source
            media="(max-width: 749px)"
            srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
          />
          <img
            src="/assets/landing/sd-home-hero-desktop.png"
            alt="Sadhna Chandan refill pack on a carved stone plinth beside a burning bambooless stick and a brass diya"
            width={2400}
            height={1357}
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
          />
        </picture>
      </div>

      <div className={styles.scrim} aria-hidden="true" />

      <div className={styles.in}>
        <div className={styles.text}>
          <p className={base["sdl-eb"]}>Bambooless · Charcoal-free · Handmade havan</p>
          <h1 id="sdl-hero-heading">
            <span>Offer only</span>
            <span>what is pure.</span>
          </h1>
          <p className={clsx(base["sdl-p"], styles.lead)}>
            Incense, dhoop and havan cups made the way they were made for centuries, for
            the pooja room in a modern home.
          </p>
        </div>

        <div className={styles.mobileMedia}>
          <picture>
            <source
              media="(min-width: 750px)"
              srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
            />
            <img
              src="/assets/landing/sd-home-hero-mobile.png"
              alt="Sadhna Chandan refill pack on a carved stone plinth with incense smoke rising"
              width={1080}
              height={1350}
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
            />
          </picture>
        </div>

        <div className={clsx(styles.cta, base["sdl-row"])}>
          <StoreLink
            className={clsx(base["sdl-btn"], base["sdl-btn--p"])}
            href="/collections/incense-sticks"
          >
            Shop incense
          </StoreLink>
          <StoreLink
            className={clsx(base["sdl-btn"], base["sdl-btn--o"])}
            href={ANY_THREE_OFFER_URL}
          >
            Any 3 for ₹1,099
          </StoreLink>
        </div>

        <div className={styles.trust}>
          <span>
            <StarIcon className={clsx(base["sdl-star"], styles.trustStar)} />
            <strong>4.7</strong> Chandan, 1629 reviews
          </span>
          <span>
            <strong>5 lakh+</strong> happy customers
          </span>
        </div>
      </div>
    </section>
  );
}
