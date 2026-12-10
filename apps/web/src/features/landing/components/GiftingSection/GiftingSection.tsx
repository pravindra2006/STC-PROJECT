import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import { BULK_GIFTING_WHATSAPP_URL, GIFT_LIST_ITEMS } from "../../data/landing";
import base from "../../styles/landingPrimitives.module.css";
import styles from "./GiftingSection.module.css";

export function GiftingSection() {
  return (
    <section className={clsx(base.sdl, base["sdl--cream"], base.belowFold)}>
      <div className={base["sdl-w"]}>
        <div className={styles.gift}>
          <StoreLink
            className={clsx(styles.hero, base["sdl-card"])}
            href="https://sadhna.co/products/shri-ram-uphaar-gift-box"
          >
            <img
              src="/assets/landing/shri-ram-uphaar.jpg"
              alt="Shri Ram Uphaar luxury pooja gift box"
              width={967}
              height={1200}
              loading="lazy"
              decoding="async"
              className={base["sdl-zoom"]}
              sizes="(min-width: 990px) 720px, 100vw"
            />
            <span className={styles.heroContent}>
              <span className={clsx(base["sdl-eb"], styles.heroEb)}>The gift box</span>
              <span className={clsx(base["sdl-d"], styles.heroTitle)}>
                Shri Ram Uphaar
              </span>
              <span>
                A luxury pooja gift box for the people who matter. ★ 4.9 from 87 reviews.
              </span>
              <span className={clsx(base["sdl-btn"], base["sdl-btn--p"], styles.heroCta)}>
                Gift it for ₹1,999
              </span>
            </span>
          </StoreLink>

          <div className={styles.side}>
            <div className={base["sdl-head__t"]}>
              <p className={base["sdl-eb"]}>Gifts &amp; pooja sets</p>
              <h2 className={base["sdl-h"]}>A pooja set for every occasion</h2>
            </div>

            <div className={styles.list}>
              {GIFT_LIST_ITEMS.map((item) => (
                <StoreLink key={item.title} className={styles.item} href={item.href}>
                  <img
                    src={item.image}
                    alt=""
                    width={200}
                    height={250}
                    loading="lazy"
                    decoding="async"
                    sizes="76px"
                  />
                  <span className={styles.itemText}>
                    <span className={clsx(base["sdl-d"], styles.itemTitle)}>
                      {item.title}
                    </span>
                    <span>{item.subtitle}</span>
                  </span>
                  <span className={styles.itemPrice}>{item.price}</span>
                </StoreLink>
              ))}
            </div>

            <div className={styles.bulk}>
              <span className={clsx(base["sdl-d"], styles.bulkTitle)}>
                Gifting for your team or a wedding?
              </span>
              <span>
                Tell us the occasion and the count, and we will put the boxes together for
                you.
              </span>
              <a
                className={clsx(base["sdl-btn"], base["sdl-btn--o"], styles.bulkBtn)}
                href={BULK_GIFTING_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Plan bulk gifting on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
