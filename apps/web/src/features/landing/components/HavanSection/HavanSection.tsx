import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { HAVAN_POINTS } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./HavanSection.module.css";

export function HavanSection() {
  return (
    <section
      className={clsx(base.sdl, base["sdl--raised"], base["sdl--line"], base.belowFold)}
    >
      <div className={base["sdl-w"]}>
        <div className={clsx(base["sdl-split"], base["sdl-split--rev"])}>
          <div className={clsx(base["sdl-split__m"], base["sdl-split__m--arch"])}>
            <img
              src="/assets/landing/sd-home-havan.png"
              alt="A havan cup smouldering in its ceramic holder on a brass thali with marigolds and a diya"
              width={1400}
              height={1750}
              loading="lazy"
              decoding="async"
              sizes="(min-width: 990px) 600px, 100vw"
              className={styles.havanImg}
            />
          </div>

          <div className={base["sdl-split__t"]}>
            <p className={base["sdl-eb"]}>For the evening havan</p>
            <h2 className={base["sdl-h"]}>
              <span>A full havan,</span>
              <span>in the palm of your hand.</span>
            </h2>
            <p className={base["sdl-p"]}>
              Desi cow dung and herbs, sun-dried by hand. Light one cup in its ceramic
              holder and let Chandan, Guggal or Lobaan fill the house.
            </p>
            <ul className={styles.pts}>
              {HAVAN_POINTS.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className={base["sdl-row"]}>
              <StoreLink
                className={clsx(base["sdl-btn"], base["sdl-btn--p"])}
                href="https://sadhna.co/products/havan-cup-combo-pack"
              >
                Shop all 3 havan cups
              </StoreLink>
              <span className={base["sdl-note"]}>Under ₹22 a havan</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
