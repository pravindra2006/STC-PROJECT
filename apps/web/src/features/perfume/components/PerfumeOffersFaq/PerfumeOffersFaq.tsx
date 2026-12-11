import clsx from "clsx";
import type { PerfumeFaqItem, PerfumeItem, PerfumeOfferConfig } from "../../types";
import styles from "./PerfumeOffersFaq.module.css";

interface PerfumeOffersFaqProps {
  perfumes: readonly PerfumeItem[];
  offer: PerfumeOfferConfig;
  faqs: readonly PerfumeFaqItem[];
  faqsHeading?: string;
  onStartPickThree: () => void;
  onAddAllSix: () => void;
}

export function PerfumeOffersFaq({
  perfumes,
  offer,
  faqs,
  faqsHeading = "Questions",
  onStartPickThree,
  onAddAllSix,
}: PerfumeOffersFaqProps) {
  const firstThree = perfumes.slice(0, 3);

  return (
    <>
      <section className={styles.sec} id="offers" aria-labelledby="pv5-off-h">
        <div className={styles.in}>
          <p className={styles.eyebrow}>Buy more, pay less</p>
          <h2 id="pv5-off-h">Three, or all {perfumes.length}</h2>

          <div className={styles.offers}>
            <article className={styles.offer}>
              <div className={styles.oPic} aria-hidden="true">
                {firstThree.map((p) => (
                  <img
                    key={p.id}
                    src={p.cardImage}
                    alt=""
                    width={480}
                    height={480}
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
              <div className={styles.oTxt}>
                <p className={clsx(styles.oTag, styles.oTagTop)}>{offer.trioTag}</p>
                <h3>Any three</h3>
                <p className={styles.oPrice}>
                  <b>₹{offer.trioPrice.toLocaleString("en-IN")}</b>
                  <s>₹{offer.trioMrp.toLocaleString("en-IN")}</s>
                  <span>Save ₹{offer.trioSave.toLocaleString("en-IN")}</span>
                </p>
                <p className={styles.oLine}>{offer.trioSubtitle}</p>
                <button
                  type="button"
                  className={styles.offerBtn}
                  onClick={onStartPickThree}
                >
                  Pick your three →
                </button>
              </div>
            </article>

            <article className={clsx(styles.offer, styles.offerB)}>
              <div className={clsx(styles.oPic, styles.oPicSix)} aria-hidden="true">
                {perfumes.map((p) => (
                  <img
                    key={p.id}
                    src={p.cardImage}
                    alt=""
                    width={480}
                    height={480}
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
              <div className={styles.oTxt}>
                <p className={styles.oTag}>{offer.sixTag}</p>
                <h3>All {perfumes.length}</h3>
                <p className={styles.oPrice}>
                  <b>₹{offer.sixPrice.toLocaleString("en-IN")}</b>
                  <s>₹{offer.sixMrp.toLocaleString("en-IN")}</s>
                  <span>Save ₹{offer.sixSave.toLocaleString("en-IN")}</span>
                </p>
                <p className={styles.oLine}>{offer.sixSubtitle}</p>
                <button
                  type="button"
                  className={styles.offerBtn}
                  onClick={onAddAllSix}
                >
                  <span>Add all {perfumes.length}</span>
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.sec} id="with" aria-labelledby="pv5-with-h">
        <div className={styles.in}>
          <p className={styles.eyebrow}>With every order</p>
          <h2 id="pv5-with-h">What arrives</h2>
          <div className={styles.with}>
            <div className={styles.gift}>
              <div className={styles.gPic}>
                <img
                  src={offer.freeGiftImage}
                  width={400}
                  height={400}
                  loading="lazy"
                  alt={offer.freeGiftTitle}
                />
              </div>
              <div className={styles.gTxt}>
                <p className={clsx(styles.oTag, styles.oTagTop)}>{offer.freeGiftBadge}</p>
                <h3>{offer.freeGiftTitle}</h3>
                <p className={styles.oPrice}>
                  <b>Free</b>
                </p>
                <p className={styles.oLine}>{offer.freeGiftSubtitle}</p>
              </div>
            </div>

            <ul className={styles.facts}>
              <li>
                <i aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M9.5 3h5v3.2M8 9.5c0-1.8 1.4-3.3 4-3.3s4 1.5 4 3.3V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM8 13h8" />
                  </svg>
                </i>
                <b>30 ml</b>
                <span>In each bottle</span>
              </li>
              <li>
                <i aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3.2c3 3.6 5.6 6.7 5.6 10.1a5.6 5.6 0 0 1-11.2 0c0-3.4 2.6-6.5 5.6-10.1z" />
                    <path d="M9.4 14.3a2.7 2.7 0 0 0 2.3 2.4" />
                  </svg>
                </i>
                <b>Alcohol-free</b>
                <span>Body perfume</span>
              </li>
              <li>
                <i aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <rect x="3" y="5.5" width="18" height="13" rx="2.2" />
                    <path d="M3 10h18M6.8 14.6h3.4" />
                  </svg>
                </i>
                <b>₹{offer.prepaidPrice}</b>
                <span>For one bottle when you pay by UPI or card</span>
              </li>
              <li>
                <i aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 11h16v9.5H4zM3 7.5h18V11H3zM12 7.5v13M12 7.5C10.8 4 7.3 4 7.3 6c0 1.5 2.5 1.5 4.7 1.5zM12 7.5C13.2 4 16.7 4 16.7 6c0 1.5-2.5 1.5-4.7 1.5z" />
                  </svg>
                </i>
                <b>Gift box</b>
                <span>Every bottle arrives boxed</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {faqs.length > 0 ? (
        <section className={styles.sec} id="faq" aria-labelledby="pv5-faq-h">
          <div className={styles.in}>
            <p className={styles.eyebrow}>Before you choose</p>
            <h2 id="pv5-faq-h">{faqsHeading}</h2>
            <div className={styles.faq}>
              {faqs.map((item) => (
                <details key={item.question}>
                  <summary>
                    {item.question}
                    <i aria-hidden="true" />
                  </summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
