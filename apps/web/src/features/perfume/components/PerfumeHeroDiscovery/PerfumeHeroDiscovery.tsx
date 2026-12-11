import clsx from "clsx";
import type { CSSProperties } from "react";
import { StoreLink } from "@/features/storefront";
import type { PerfumeHeroConfig, PerfumeItem, PerfumeOfferConfig } from "../../types";
import styles from "./PerfumeHeroDiscovery.module.css";

interface PerfumeHeroDiscoveryProps {
  hero: PerfumeHeroConfig;
  perfumes: readonly PerfumeItem[];
  offer: PerfumeOfferConfig;
  selectedId: PerfumeItem["id"] | null;
  onSelectPersona: (id: PerfumeItem["id"]) => void;
  onBrowseAll: () => void;
  onAddToCart: (perfume: PerfumeItem) => void;
}

export function PerfumeHeroDiscovery({
  hero,
  perfumes,
  offer,
  selectedId,
  onSelectPersona,
  onBrowseAll,
  onAddToCart,
}: PerfumeHeroDiscoveryProps) {
  const activePerfume = perfumes.find((p) => p.id === selectedId) ?? null;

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
          STC alcohol-free body perfumes
        </h1>
        <p className={styles.vh}>{perfumes.length} scents, 30 ml. IFRA compliant.</p>
        {hero.bannerUrl ? (
          <img
            className={styles.heroImg}
            src={hero.bannerUrl}
            alt={hero.bannerAlt}
            width={2688}
            height={1152}
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        ) : null}
      </section>

      <section className={styles.disc} aria-labelledby="pv5-disc-h">
        <div className={styles.head}>
          <p className={styles.eyebrow}>{hero.eyebrow}</p>
          <h2 className={styles.display} id="pv5-disc-h">
            {hero.title}
          </h2>
          <p className={styles.sub}>
            {perfumes.length} fragrances
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.vh}>, </span>30 ml
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.vh}>, </span>₹{offer.price} each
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
              Browse all {perfumes.length}
            </a>
          </div>

          <div
            className={styles.stylesGrid}
            role="group"
            aria-labelledby="pv5-ask-q"
          >
            {perfumes.map((perfume) => {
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
                      <StoreLink href={activePerfume.url}>{activePerfume.name}</StoreLink>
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
                      <b>₹{activePerfume.price}</b>
                      <s>₹{activePerfume.mrp.toLocaleString("en-IN")}</s>
                      <span className={styles.sv}>
                        Save ₹{Math.max(0, activePerfume.mrp - activePerfume.price)}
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
                      <StoreLink className={styles.mMore} href={activePerfume.url}>
                        Explore {activePerfume.name} →
                      </StoreLink>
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
