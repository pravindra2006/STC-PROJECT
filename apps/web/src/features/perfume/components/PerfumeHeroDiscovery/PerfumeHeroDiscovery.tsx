import clsx from "clsx";
import type { CSSProperties } from "react";
import { PERFUME_ITEMS, PERFUME_OFFER, PERFUME_PERSONA_ORDER } from "../../data/perfume";
import type { PerfumeItem } from "../../types";
import styles from "./PerfumeHeroDiscovery.module.css";

interface PerfumeHeroDiscoveryProps {
  selectedId: PerfumeItem["id"] | null;
  onSelectPersona: (id: PerfumeItem["id"]) => void;
  onBrowseAll: () => void;
  onAddToCart: (perfume: PerfumeItem) => void;
}

export function PerfumeHeroDiscovery({
  selectedId,
  onSelectPersona,
  onBrowseAll,
  onAddToCart,
}: PerfumeHeroDiscoveryProps) {
  const activePerfume = PERFUME_ITEMS.find((p) => p.id === selectedId) ?? null;

  return (
    <div
      className={styles.first}
      style={
        activePerfume
          ? ({ "--pv-tint": activePerfume.mist } as CSSProperties)
          : undefined
      }
    >
      <section className={styles.hero} aria-labelledby="pv5-hero-h">
        <h1 className={styles.vh} id="pv5-hero-h">
          Sadhna.co alcohol-free body perfumes
        </h1>
        <p className={styles.vh}>6 scents, 30 ml. IFRA compliant.</p>
        <img
          className={styles.heroImg}
          src="/assets/perfume/pv5-banner.webp"
          alt="Sadhna.co alcohol-free body perfumes"
          width={2688}
          height={1152}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
      </section>

      <section className={styles.disc} aria-labelledby="pv5-disc-h">
        <div className={styles.head}>
          <p className={styles.eyebrow}>Sadhna.co Body Perfumes</p>
          <h2 className={styles.display} id="pv5-disc-h">
            Find the fragrance that feels like you.
          </h2>
          <p className={styles.sub}>
            Six fragrances<span className={styles.dot} aria-hidden="true" />
            <span className={styles.vh}>, </span>30 ml
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.vh}>, </span>₹{PERFUME_OFFER.price} each
          </p>
        </div>

        <div className={styles.ask}>
          <div className={styles.askRow}>
            <h2 className={styles.q} id="pv5-ask-q">
              Which feels most like you?
            </h2>
            <a
              className={styles.browseLink}
              href="#browse"
              onClick={(e) => {
                e.preventDefault();
                onBrowseAll();
              }}
            >
              Browse all six
            </a>
          </div>

          <div
            className={styles.stylesGrid}
            role="group"
            aria-labelledby="pv5-ask-q"
          >
            {PERFUME_PERSONA_ORDER.map((id) => {
              const perfume = PERFUME_ITEMS.find((p) => p.id === id);
              if (!perfume) return null;
              const pressed = selectedId === perfume.id;
              return (
                <button
                  key={perfume.id}
                  type="button"
                  className={styles.styleBtn}
                  aria-pressed={pressed}
                  aria-label={perfume.persona.fullLabel}
                  style={{ "--acc": perfume.accent } as CSSProperties}
                  onClick={() => onSelectPersona(perfume.id)}
                >
                  <span className={styles.syText}>
                    <b>{perfume.persona.title}</b>
                    <small>{perfume.persona.subtitle}</small>
                  </span>
                  <span className={styles.syIcon} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>

        <div className={clsx(styles.matchSlot, activePerfume && styles.matchSlotOpen)}>
          <div className={styles.matchClip}>
            {activePerfume ? (
              <div
                className={styles.match}
                style={{ "--acc": activePerfume.accent } as CSSProperties}
              >
                <div className={styles.matchPhoto}>
                  <img
                    src={activePerfume.cardImage}
                    alt={`${activePerfume.name} body perfume, 30 ml`}
                    width={960}
                    height={1200}
                    decoding="async"
                  />
                </div>

                <div className={styles.matchCopy}>
                  <div className={styles.mWords}>
                    {activePerfume.nudge ? (
                      <p
                        className={clsx(
                          styles.mNudge,
                          activePerfume.nudge.isTop && styles.mNudgeTop,
                        )}
                      >
                        {activePerfume.nudge.text}
                      </p>
                    ) : null}
                    <p className={styles.mTag}>{activePerfume.persona.fullLabel}</p>
                    <p className={styles.mName}>
                      <a href={activePerfume.url}>{activePerfume.name}</a>
                    </p>
                    <p className={styles.mHi}>
                      <span lang="hi">{activePerfume.hindi}</span>
                      <span className={styles.dot} aria-hidden="true" />
                      30 ml
                    </p>
                    <p
                      className={styles.rt}
                      role="img"
                      aria-label={`Rated ${activePerfume.rating.toFixed(2)} out of 5, ${activePerfume.reviewCount} reviews`}
                    >
                      <i
                        className={styles.st}
                        style={
                          {
                            "--pct": `${((activePerfume.rating / 5) * 100).toFixed(1)}%`,
                          } as CSSProperties
                        }
                      />
                      <b>{activePerfume.rating.toFixed(2)}</b>
                      <span>({activePerfume.reviewCount})</span>
                    </p>
                    <p className={styles.mThink}>{activePerfume.line}.</p>
                  </div>

                  <ol className={styles.mSteps} aria-label="Notes">
                    <li>
                      <small>Top</small>
                      <b>{activePerfume.notes.top}</b>
                    </li>
                    <li>
                      <small>Heart</small>
                      <b>{activePerfume.notes.heart}</b>
                    </li>
                    <li>
                      <small>Base</small>
                      <b>{activePerfume.notes.base}</b>
                    </li>
                  </ol>

                  <div className={styles.mBuy}>
                    <p className={styles.mPrice}>
                      <b>₹{PERFUME_OFFER.price}</b>
                      <s>₹{PERFUME_OFFER.mrp.toLocaleString("en-IN")}</s>
                      <span className={styles.sv}>
                        Save ₹{PERFUME_OFFER.saveSingle}
                      </span>
                    </p>
                    <div className={styles.mActs}>
                      <button
                        type="button"
                        className={styles.addBtn}
                        onClick={() => onAddToCart(activePerfume)}
                      >
                        Add to cart
                      </button>
                      <a className={styles.mMore} href={activePerfume.url}>
                        Explore {activePerfume.name} →
                      </a>
                    </div>
                    <p className={styles.mCap}>
                      Notes describe the scent, not the ingredients.
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
