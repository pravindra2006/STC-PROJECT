import clsx from "clsx";
import type { CSSProperties } from "react";
import styles from "./StoreSkeletons.module.css";

function Sk({
  width = "100%",
  height,
  aspectRatio,
  dark = false,
  borderRadius,
  className,
  style,
}: {
  width?: string | number;
  height?: string | number;
  aspectRatio?: string;
  dark?: boolean;
  borderRadius?: string | number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={clsx(dark ? styles.shimmerDark : styles.shimmer, className)}
      aria-hidden="true"
      style={{
        width,
        height,
        aspectRatio,
        borderRadius,
        ...style,
      }}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   HOME PAGE (Hero + Scent Ribbon + Ritual Categories + 8 Below-Fold Sections)
   ═══════════════════════════════════════════════════════════════════════════ */

export function StoreHomeSkeleton() {
  return (
    <div className={styles.homeRoot} aria-busy="true" aria-label="Loading homepage">
      <span className="visually-hidden">Loading STC storefront</span>

      {/* HeroSection */}
      <section className={styles.homeHero} aria-hidden="true">
        <div className={styles.homeHeroMediaGlow} />
        <div className={styles.homeHeroIn}>
          <div className={styles.homeHeroText}>
            <Sk dark width="min(200px, 65%)" height={32} borderRadius={999} />
            <Sk dark width="min(150px, 50%)" height={14} />
            <div style={{ display: "grid", gap: 10 }}>
              <Sk dark width="94%" height={54} />
              <Sk dark width="74%" height={54} />
            </div>
            <div style={{ display: "grid", gap: 8, maxWidth: 470 }}>
              <Sk dark width="96%" height={18} />
              <Sk dark width="72%" height={18} />
            </div>
          </div>

          <div className={styles.homeHeroMobileMedia}>
            <Sk dark width="100%" height={450} borderRadius={0} />
          </div>

          <div className={styles.homeHeroCtas}>
            <Sk dark width={186} height={54} borderRadius={999} className={styles.homeHeroCtaBtn} />
            <Sk dark width={164} height={54} borderRadius={999} className={styles.homeHeroCtaBtn} />
          </div>

          <div className={styles.homeHeroTrust}>
            <Sk dark width={156} height={16} />
            <Sk dark width={178} height={16} />
          </div>
        </div>
      </section>

      {/* ScentRibbon */}
      <div className={styles.homeRibbon} aria-hidden="true">
        <div className={styles.homeRibbonTrack}>
          {Array.from({ length: 7 }).map((_, i) => (
            <Sk
              key={i}
              dark
              width={78 + ((i * 17) % 34)}
              height={20}
              borderRadius={999}
              style={{ flex: "none" }}
            />
          ))}
        </div>
      </div>

      {/* RitualCategoriesSection (6 arched frames desktop, 3 <= 989px) */}
      <section className={styles.homeBandDark} aria-hidden="true">
        <div className={styles.homeBandInner}>
          <div className={styles.homeHead}>
            <div className={styles.homeHeadText}>
              <Sk dark width="min(140px, 45%)" height={13} />
              <Sk dark width="min(360px, 85%)" height={44} />
            </div>
            <Sk dark width={82} height={18} />
          </div>

          <div className={styles.ritualGrid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={styles.ritualCard}>
                <div className={styles.ritualArch}>
                  <div className={styles.ritualArchInner}>
                    <Sk dark width="100%" height="100%" borderRadius={0} />
                  </div>
                </div>
                <div className={styles.ritualMeta}>
                  <Sk dark width="74%" height={20} />
                  <Sk dark width="54%" height={13} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export type HomeBandKey =
  | "house_offer"
  | "bestsellers"
  | "places"
  | "havan_feature"
  | "perfume_showcase"
  | "craft"
  | "voices"
  | "gifting";

export function HomeSectionBandSkeleton({ sectionKey }: { sectionKey: HomeBandKey }) {
  switch (sectionKey) {
    case "house_offer":
      return (
        <section className={styles.homeBandDeepLine} aria-busy="true">
          <div className={styles.homeBandInner}>
            <div className={styles.homeSplit}>
              <div className={styles.homeSplitMedia}>
                <Sk dark aspectRatio="1 / 1" borderRadius={22} />
              </div>
              <div className={styles.homeSplitBody}>
                <Sk dark width="min(180px, 55%)" height={32} borderRadius={999} />
                <div style={{ display: "grid", gap: 10 }}>
                  <Sk dark width="88%" height={40} />
                  <Sk dark width="68%" height={40} />
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  <Sk dark width="94%" height={18} />
                  <Sk dark width="76%" height={18} />
                </div>
                <div className={styles.homeOfferStats}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className={styles.homeOfferStat}>
                      <Sk dark width="62%" height={30} />
                      <Sk dark width="84%" height={14} />
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                  <Sk dark width={200} height={54} borderRadius={999} />
                  <Sk dark width={140} height={15} />
                </div>
              </div>
            </div>
          </div>
        </section>
      );

    case "bestsellers":
      return (
        <section className={styles.homeBandCream} aria-busy="true">
          <div className={styles.homeBandInner}>
            <div className={styles.homeHead}>
              <div className={styles.homeHeadText}>
                <Sk width="min(130px, 40%)" height={13} />
                <Sk width="min(360px, 85%)" height={44} />
              </div>
              <Sk width={132} height={18} />
            </div>
            <div className={styles.homeBestGrid}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className={styles.homeBestCard}>
                  <div className={styles.homeBestMedia}>
                    <Sk width="100%" height="100%" borderRadius={0} />
                  </div>
                  <div className={styles.homeBestBody}>
                    <Sk width="58%" height={14} />
                    <Sk width="78%" height={22} />
                    <Sk width="88%" height={14} />
                    <div className={styles.homeBestFoot}>
                      <div style={{ display: "grid", gap: 4, flex: 1 }}>
                        <Sk width={72} height={22} />
                        <Sk width={88} height={13} />
                      </div>
                      <Sk width={78} height={44} borderRadius={999} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "places":
      return (
        <section className={styles.homeBandDark} aria-busy="true">
          <div className={styles.homeBandInner}>
            <div className={clsx(styles.homeHead, styles.homeHeadCenter)}>
              <div className={styles.homeHeadText}>
                <Sk dark width={120} height={13} />
                <Sk dark width="min(380px, 88%)" height={44} />
                <Sk dark width="min(420px, 92%)" height={18} />
              </div>
            </div>
            <div className={styles.homePlacesGrid}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className={styles.homePlaceCard}>
                  <div className={styles.homePlaceCaption}>
                    <Sk dark width="68%" height={28} />
                    <Sk dark width="92%" height={15} />
                    <Sk dark width="46%" height={14} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "havan_feature":
      return (
        <section className={styles.homeBandRaisedLine} aria-busy="true">
          <div className={styles.homeBandInner}>
            <div className={clsx(styles.homeSplit, styles.homeSplitRev)}>
              <div className={clsx(styles.homeSplitMedia, styles.homeSplitArch)}>
                <Sk dark aspectRatio="4 / 3.8" />
              </div>
              <div className={styles.homeSplitBody}>
                <Sk dark width="min(140px, 45%)" height={13} />
                <div style={{ display: "grid", gap: 10 }}>
                  <Sk dark width="84%" height={40} />
                  <Sk dark width="64%" height={40} />
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  <Sk dark width="92%" height={18} />
                  <Sk dark width="74%" height={18} />
                </div>
                <div className={styles.homeBullets}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className={styles.homeBulletRow}>
                      <span className={styles.homeBulletDot} aria-hidden="true" />
                      <Sk dark width={`${76 - i * 8}%`} height={16} />
                    </div>
                  ))}
                </div>
                <Sk dark width={190} height={54} borderRadius={999} />
              </div>
            </div>
          </div>
        </section>
      );

    case "perfume_showcase":
      return (
        <section className={styles.homeBandBlackLine} aria-busy="true">
          <div className={styles.homeBandInner}>
            <div className={styles.homeSplit}>
              <div className={styles.homeSplitMedia}>
                <Sk dark aspectRatio="4 / 3" borderRadius={22} />
              </div>
              <div className={styles.homeSplitBody}>
                <Sk dark width="min(150px, 45%)" height={13} />
                <div style={{ display: "grid", gap: 10 }}>
                  <Sk dark width="88%" height={40} />
                  <Sk dark width="62%" height={40} />
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  <Sk dark width="94%" height={18} />
                  <Sk dark width="70%" height={18} />
                </div>
                <Sk dark width={200} height={54} borderRadius={999} />
              </div>
            </div>

            <div className={styles.homePerfumeStrip}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={styles.homePerfumeStripItem}>
                  <Sk dark aspectRatio="1 / 1" borderRadius={16} />
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <Sk dark width="54%" height={18} />
                    <Sk dark width="32%" height={13} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "craft":
      return (
        <section className={styles.homeBandCream} aria-busy="true">
          <div className={styles.homeBandInner}>
            <div className={styles.homeSplit}>
              <div className={styles.homeSplitMedia}>
                <Sk aspectRatio="5 / 4" borderRadius={22} />
                <div className={styles.homeCraftBadge}>
                  <Sk dark width="72%" height={26} />
                  <Sk dark width="90%" height={14} />
                </div>
              </div>
              <div className={styles.homeSplitBody}>
                <Sk width="min(130px, 42%)" height={13} />
                <Sk width="82%" height={42} />
                <div style={{ display: "grid", gap: 8 }}>
                  <Sk width="94%" height={18} />
                  <Sk width="74%" height={18} />
                </div>
                <div className={styles.homeCraftPillars}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className={styles.homeCraftPillar}>
                      <Sk width={30} height={30} borderRadius={999} style={{ flex: "none" }} />
                      <div style={{ flex: 1, display: "grid", gap: 6 }}>
                        <Sk width="78%" height={16} />
                        <Sk width="92%" height={13} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      );

    case "voices":
      return (
        <section className={styles.homeBandDark} aria-busy="true">
          <div className={styles.homeBandInner}>
            <div className={styles.homeHead}>
              <div className={styles.homeHeadText}>
                <Sk dark width={120} height={13} />
                <Sk dark width="min(480px, 92%)" height={44} />
                <Sk dark width={160} height={14} />
              </div>
              <div className={styles.homeVoicesStats}>
                <div style={{ display: "grid", gap: 6 }}>
                  <Sk dark width={96} height={38} />
                  <Sk dark width={110} height={14} />
                </div>
                <div style={{ display: "grid", gap: 6 }}>
                  <Sk dark width={74} height={38} />
                  <Sk dark width={132} height={14} />
                </div>
              </div>
            </div>

            <div className={styles.homeQuotesGrid}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className={styles.homeQuoteCard}>
                  <Sk dark width={88} height={15} />
                  <div style={{ display: "grid", gap: 8 }}>
                    <Sk dark width="96%" height={20} />
                    <Sk dark width="88%" height={20} />
                    <Sk dark width="68%" height={20} />
                  </div>
                  <div className={styles.homeQuoteFooter}>
                    <Sk dark width={36} height={36} borderRadius={999} style={{ flex: "none" }} />
                    <div style={{ flex: 1, display: "grid", gap: 5 }}>
                      <Sk dark width="62%" height={14} />
                      <Sk dark width="44%" height={12} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "gifting":
      return (
        <section className={styles.homeBandCream} aria-busy="true">
          <div className={styles.homeBandInner}>
            <div className={styles.homeGift}>
              <div className={styles.homeGiftHero}>
                <div style={{ display: "grid", gap: 10, width: "min(380px, 100%)" }}>
                  <Sk dark width={120} height={13} />
                  <Sk dark width="88%" height={36} />
                  <Sk dark width="74%" height={16} />
                  <Sk dark width={176} height={50} borderRadius={999} />
                </div>
              </div>
              <div className={styles.homeGiftSide}>
                <div style={{ display: "grid", gap: 10 }}>
                  <Sk width={120} height={13} />
                  <Sk width="78%" height={40} />
                </div>
                <div className={styles.homeGiftList}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className={styles.homeGiftItem}>
                      <Sk width={72} height={72} borderRadius={12} style={{ flex: "none" }} />
                      <div style={{ flex: 1, display: "grid", gap: 6 }}>
                        <Sk width="68%" height={20} />
                        <Sk width="86%" height={14} />
                      </div>
                      <Sk width={56} height={20} style={{ flex: "none" }} />
                    </div>
                  ))}
                </div>
                <div className={styles.homeGiftBulk}>
                  <Sk dark width="70%" height={24} />
                  <Sk dark width="92%" height={15} />
                  <Sk dark width={180} height={46} borderRadius={999} />
                </div>
              </div>
            </div>
          </div>
        </section>
      );
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   CATALOG PAGES (Incense / Havan / Dhoop / Attar / Combos / Dynamic)
   ═══════════════════════════════════════════════════════════════════════════ */

function CatalogProductCardSkeleton() {
  return (
    <div className={styles.catCard}>
      <div className={styles.catCardMedia}>
        <Sk width="100%" height="100%" borderRadius={0} />
        <div className={styles.catCardTagBar}>
          <Sk width={74} height={20} borderRadius={2} />
        </div>
      </div>
      <div className={styles.catCardBody}>
        <div className={styles.catCardTitleRow}>
          <Sk width="62%" height={22} />
          <Sk width={58} height={20} className={styles.catCardDesktopPrice} />
        </div>
        <Sk width="92%" height={15} />
        <Sk width="54%" height={14} />
        <Sk width="44%" height={13} />
        <div className={styles.catCardMobileOnly}>
          <Sk width="100%" height={44} borderRadius={8} />
          <Sk width="100%" height={44} borderRadius={8} />
        </div>
      </div>
    </div>
  );
}

export function StoreCatalogSkeleton({
  cardCount = 8,
  showFilterBar = true,
  columns = 4,
}: {
  cardCount?: number;
  showFilterBar?: boolean;
  columns?: 3 | 4;
}) {
  return (
    <div className={styles.catRoot} aria-busy="true" aria-label="Loading collection">
      <span className="visually-hidden">Loading products</span>

      {/* CatalogHero: dark left-aligned >= 990px, parchment centered < 990px */}
      <div className={styles.catHero}>
        <div className={clsx(styles.shimmer, styles.catHeroKicker)} aria-hidden="true" />
        <div className={clsx(styles.shimmer, styles.catHeroTitle)} aria-hidden="true" />
        <div className={clsx(styles.shimmer, styles.catHeroTitleMobile)} aria-hidden="true" />
      </div>

      {showFilterBar ? (
        <div className={styles.catFilterBar} aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <Sk
              key={i}
              width={64 + ((i * 19) % 36)}
              height={16}
              style={{ flex: "none" }}
            />
          ))}
        </div>
      ) : null}

      <div className={clsx(styles.catGrid, columns === 3 && styles.catGridThree)}>
        {Array.from({ length: cardCount }).map((_, i) => (
          <CatalogProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function CatalogSecondarySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading gallery, reviews and FAQs">
      <span className="visually-hidden">Loading reviews and details</span>

      {/* Gallery Strip */}
      <section className={styles.catSec}>
        <div className={styles.catSecTitle}>
          <Sk width="min(260px, 65%)" height={30} />
        </div>
        <div className={styles.catStrip}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={styles.catGalItem}>
              <Sk width="100%" height={172} borderRadius={8} />
              <Sk width="55%" height={12} />
              <Sk width="86%" height={14} />
              <Sk width="48%" height={12} />
            </div>
          ))}
        </div>
      </section>

      {/* Comparison Box */}
      <section className={styles.catSec}>
        <div className={styles.catSecTitle}>
          <Sk width="min(240px, 60%)" height={30} />
        </div>
        <div className={styles.catCompareBox}>
          <div className={styles.catCompareCol}>
            <Sk width={96} height={36} />
            <Sk width="76%" height={15} />
            <Sk width="60%" height={15} />
          </div>
          <div className={clsx(styles.catCompareCol, styles.catCompareColRight)}>
            <Sk width={96} height={36} />
            <Sk width="76%" height={15} />
            <Sk width="60%" height={15} />
          </div>
        </div>
      </section>

      {/* Reviews Strip */}
      <section className={styles.catSec}>
        <div className={styles.catSecTitle}>
          <Sk width="min(280px, 70%)" height={30} />
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16, overflow: "hidden" }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Sk key={i} width={86} height={40} borderRadius={18} style={{ flex: "none" }} />
          ))}
        </div>
        <div style={{ maxWidth: 680, margin: "0 auto 18px" }}>
          <Sk width="100%" height={48} borderRadius={12} />
        </div>
        <ReviewCardsSkeleton count={4} layout="strip" />
      </section>

      {/* FAQ Section */}
      <section className={styles.catFaqSec}>
        <div className={styles.catFaqHeadingCol}>
          <Sk width="min(220px, 65%)" height={34} />
        </div>
        <div className={styles.catFaqList}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={styles.catFaqRow}>
              <Sk width={`${68 + ((i * 11) % 24)}%`} height={20} />
              <Sk width={18} height={18} borderRadius={4} style={{ flex: "none" }} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PERFUME PAGE (21:9 Hero + Persona Pills + 6-Col Tile Grid + Editorial/Offers)
   ═══════════════════════════════════════════════════════════════════════════ */

export function StorePerfumeSkeleton() {
  return (
    <div className={styles.perfRoot} aria-busy="true" aria-label="Loading body perfumes">
      <span className="visually-hidden">Loading body perfume collection</span>

      <div className={styles.perfHeroBanner}>
        <Sk dark width="100%" height="100%" borderRadius={0} />
      </div>

      <div className={styles.perfDisc}>
        <div className={styles.perfDiscHead}>
          <Sk width="min(220px, 65%)" height={12} />
          <Sk width="92%" height={52} />
          <Sk width="64%" height={52} />
          <Sk width="min(260px, 75%)" height={18} />
        </div>

        <div>
          <div className={styles.perfAskRow}>
            <Sk width="min(210px, 62%)" height={24} />
            <Sk width={88} height={16} />
          </div>
          <div className={styles.perfPersonas}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Sk key={i} width="100%" height={48} borderRadius={24} />
            ))}
          </div>
        </div>
      </div>

      <div className={styles.perfBrowse}>
        <div className={styles.perfBrowseIn}>
          <div className={styles.perfBrowseHead}>
            <Sk width={160} height={30} />
            <div style={{ display: "flex", gap: 12 }}>
              <Sk width={68} height={32} />
              <Sk width={64} height={32} />
            </div>
          </div>

          <div className={styles.perfGrid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={styles.perfTile}>
                <Sk width={64} height={16} borderRadius={3} />
                <Sk aspectRatio="1 / 1" borderRadius={5} />
                <Sk width="74%" height={20} style={{ alignSelf: "center" }} />
                <Sk width="56%" height={13} style={{ alignSelf: "center" }} />
                <Sk width="64%" height={13} style={{ alignSelf: "center" }} />
                <div className={styles.perfTileNotes}>
                  {Array.from({ length: 3 }).map((__, j) => (
                    <div key={j} className={styles.perfTileNoteItem}>
                      <Sk width={42} height={42} borderRadius={999} />
                      <Sk width="82%" height={11} />
                    </div>
                  ))}
                </div>
                <Sk width="60%" height={18} style={{ alignSelf: "center" }} />
                <Sk width="100%" height={40} borderRadius={10} />
              </div>
            ))}
          </div>

          <div className={styles.perfStripBanner}>
            <div style={{ display: "grid", gap: 6, flex: 1 }}>
              <Sk width={132} height={20} />
              <Sk width="min(220px, 80%)" height={13} />
            </div>
            <Sk width={116} height={42} borderRadius={12} style={{ flex: "none" }} />
          </div>

          <div className={styles.perfTrustBar}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className={styles.perfTrustCell}>
                <Sk width={38} height={38} borderRadius={999} />
                <Sk width="78%" height={12} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function StorePerfumeSecondarySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading perfume stories and bundles">
      <span className="visually-hidden">Loading perfume editorial details</span>

      <section className={styles.perfEd}>
        <div className={styles.perfEdIn}>
          <Sk dark width={140} height={12} />
          <Sk dark width="min(340px, 82%)" height={44} />
          <div style={{ display: "flex", gap: 8, overflow: "hidden" }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Sk key={i} dark width={82} height={36} borderRadius={18} style={{ flex: "none" }} />
            ))}
          </div>
          <div className={styles.perfEdChaps}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={styles.perfEdCard}>
                <Sk dark aspectRatio="1 / 1" borderRadius={0} />
                <div className={styles.perfEdCardBody}>
                  <Sk dark width="68%" height={32} />
                  <Sk dark width="54%" height={14} />
                  <Sk dark width="88%" height={18} />
                  <Sk dark width="80%" height={13} />
                  <Sk dark width="100%" height={44} borderRadius={12} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.perfOffersSec}>
        <div className={styles.perfBrowseIn}>
          <Sk width={130} height={12} />
          <Sk width="min(260px, 75%)" height={32} style={{ marginTop: 8 }} />
          <div className={styles.perfOffersGrid}>
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className={styles.perfOfferCard}>
                <Sk width="100%" height={200} borderRadius={0} />
                <div style={{ padding: 18, display: "grid", gap: 10 }}>
                  <Sk width={96} height={18} borderRadius={3} />
                  <Sk width={160} height={28} />
                  <Sk width={180} height={20} />
                  <Sk width="78%" height={14} />
                  <Sk width="min(210px, 100%)" height={46} borderRadius={12} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.perfOffersSec}>
        <div className={styles.perfBrowseIn}>
          <Sk width={120} height={12} />
          <Sk width="min(220px, 68%)" height={32} style={{ marginTop: 8 }} />
          <div className={styles.perfWithGrid}>
            <div className={styles.perfGiftCard}>
              <Sk width="100%" height="100%" borderRadius={0} />
              <div style={{ padding: 16, display: "grid", gap: 8 }}>
                <Sk width={88} height={16} borderRadius={3} />
                <Sk width="80%" height={24} />
                <Sk width={56} height={18} />
                <Sk width="92%" height={14} />
              </div>
            </div>
            <div className={styles.perfFactsGrid}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className={styles.perfFactTile}>
                  <Sk width={36} height={36} borderRadius={999} style={{ flex: "none" }} />
                  <div style={{ flex: 1, display: "grid", gap: 5 }}>
                    <Sk width="54%" height={16} />
                    <Sk width="80%" height={12} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   OFFERS PAGE (Hero + Filter Bar + 3-Col Product Grid + Sticky/Fixed Box Tray)
   ═══════════════════════════════════════════════════════════════════════════ */

export function StoreOfferSkeleton() {
  return (
    <div className={styles.offerRoot} aria-busy="true" aria-label="Loading offer builder">
      <span className="visually-hidden">Loading offer campaign</span>

      <div className={styles.offerHero}>
        <div className={styles.offerHeroInner}>
          <div style={{ display: "grid", gap: 8, width: "min(260px, 54%)" }}>
            <Sk dark width="88%" height={26} />
            <Sk dark width="74%" height={26} />
            <Sk dark width={120} height={22} />
          </div>
          <Sk dark width="min(340px, 42%)" height={156} borderRadius={12} />
          <div className={styles.offerHeroDesktopGift}>
            <Sk dark width={96} height={42} />
            <Sk dark width={190} height={16} />
            <Sk dark width={150} height={15} />
          </div>
        </div>
      </div>

      <div className={styles.catFilterBar} aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Sk
            key={i}
            width={64 + ((i * 19) % 36)}
            height={16}
            style={{ flex: "none" }}
          />
        ))}
      </div>

      <div className={styles.offerLayout}>
        <div className={styles.offerGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <CatalogProductCardSkeleton key={i} />
          ))}
        </div>

        <aside className={styles.offerTray} aria-hidden="true">
          <Sk width="74%" height={20} />
          <Sk width="100%" height={4} borderRadius={2} />
          <div className={styles.offerTraySlots}>
            <div className={styles.offerTraySlot}>
              <Sk width="100%" height="100%" borderRadius={8} />
            </div>
            <div className={styles.offerTraySlot}>
              <Sk width="100%" height="100%" borderRadius={8} />
            </div>
            <div className={styles.offerTraySlot}>
              <Sk width="100%" height="100%" borderRadius={8} />
            </div>
            <div className={styles.offerTrayGift}>
              <Sk width="100%" height="100%" borderRadius={8} />
            </div>
            <div className={styles.offerTrayGift}>
              <Sk width="100%" height="100%" borderRadius={8} />
            </div>
          </div>
          <div className={styles.offerTrayDesktopCta}>
            <Sk width="100%" height={52} borderRadius={8} />
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   PRODUCT DETAIL PAGE (Gallery + BuyBox + 2-Col Buyers + Craft Details)
   ═══════════════════════════════════════════════════════════════════════════ */

export function StorePdpSkeleton() {
  return (
    <div className={styles.pdpRoot} aria-busy="true" aria-label="Loading product details">
      <span className="visually-hidden">Loading product page</span>
      <div className={styles.pdpMain}>
        <section className={styles.pdpTop}>
          {/* PdpGallery */}
          <div>
            <div className={styles.pdpGalleryMain}>
              <Sk width="100%" height="100%" borderRadius={0} />
              <div className={styles.pdpGalleryDots}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Sk key={i} width={i === 0 ? 18 : 7} height={7} borderRadius={4} />
                ))}
              </div>
            </div>
            <div className={styles.pdpGalleryThumbs}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Sk key={i} aspectRatio="1 / 1" borderRadius={10} />
              ))}
            </div>
          </div>

          {/* PdpBuyBox */}
          <div className={styles.pdpBuyCol}>
            <div className={styles.pdpTitleRow}>
              <Sk width="72%" height={36} />
              <Sk width={76} height={28} className={styles.pdpTitlePriceDesktop} />
            </div>
            <Sk width="44%" height={16} />
            <Sk width="52%" height={18} />

            {/* 2-col variant cards */}
            <div className={styles.pdpVariantGrid}>
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className={styles.pdpVariantBtn}>
                  <Sk width={44} height={52} borderRadius={6} />
                  <div style={{ display: "grid", gap: 5 }}>
                    <Sk width="78%" height={15} />
                    <Sk width="58%" height={13} />
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.pdpPriceRow}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Sk width={82} height={30} />
                <Sk width={56} height={18} />
                <Sk width={72} height={22} borderRadius={999} />
              </div>
              <Sk width={88} height={34} borderRadius={999} />
            </div>

            <Sk width="100%" height={54} borderRadius={12} />
            <Sk width="62%" height={14} style={{ alignSelf: "center" }} />
            <Sk width="48%" height={16} style={{ alignSelf: "center" }} />

            <div className={styles.pdpIconsGrid}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className={styles.pdpIconPill}>
                  <Sk width={24} height={24} borderRadius={999} style={{ flex: "none" }} />
                  <Sk width="70%" height={13} />
                </div>
              ))}
            </div>

            <div className={styles.pdpBundleCard}>
              <Sk width="68%" height={22} />
              <Sk width="min(260px, 85%)" aspectRatio="16 / 9" borderRadius={10} />
              <Sk width="56%" height={15} />
              <Sk width="100%" height={54} borderRadius={12} />
            </div>

            <div className={styles.pdpDeliveryBox}>
              <div className={styles.pdpDeliverySteps}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} style={{ display: "grid", gap: 6, justifyItems: "center", width: "100%" }}>
                    <Sk width={44} height={44} borderRadius={999} />
                    <Sk width="72%" height={13} />
                  </div>
                ))}
              </div>
              <Sk width="70%" height={14} style={{ alignSelf: "center" }} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

/** Renders both columns of `.buyersGrid` (left photo highlights, right written reviews) */
export function PdpBuyersSkeleton() {
  return (
    <>
      <section className={styles.pdpBuyersSec} aria-busy="true">
        <Sk width={180} height={24} style={{ margin: "0 auto 12px" }} />
        <div className={styles.pdpBuyersHighlights}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={styles.pdpHighlightCard}>
              <div className={styles.reviewHeadRow}>
                <Sk width={72} height={14} />
                <Sk width={60} height={16} borderRadius={999} />
              </div>
              <Sk width="100%" height={132} borderRadius={9} />
              <Sk width="92%" height={13} />
              <Sk width="74%" height={13} />
              <div className={styles.reviewFootRow}>
                <Sk width={26} height={26} borderRadius={999} style={{ flex: "none" }} />
                <Sk width="58%" height={13} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.pdpBuyersSec} aria-busy="true">
        <Sk width={220} height={24} style={{ margin: "0 auto 12px" }} />
        <div className={styles.pdpBuyersSummary}>
          <Sk width={156} height={18} />
          <Sk width={116} height={30} borderRadius={999} />
        </div>
        <div className={styles.pdpBuyersList}>
          {Array.from({ length: 4 }).map((_, i) => (
            <ReviewCardSkeletonItem key={i} withThumb={i % 2 === 0} />
          ))}
        </div>
      </section>
    </>
  );
}

export function PdpCraftDetailsSkeleton() {
  return (
    <div className={styles.pdpCraftPad} aria-busy="true" aria-label="Loading product craft details">
      <div className={styles.pdpCraftTwo}>
        <section className={styles.pdpCraftSec}>
          <Sk width={160} height={24} style={{ margin: "0 auto 14px" }} />
          <Sk width="min(340px, 100%)" height={74} borderRadius={14} style={{ margin: "0 auto" }} />
          <Sk width="min(340px, 100%)" height={10} borderRadius={5} style={{ margin: "18px auto 0" }} />
          <Sk width="min(240px, 80%)" height={20} style={{ margin: "14px auto 0" }} />
        </section>

        <section className={styles.pdpCraftSec}>
          <Sk width={160} height={24} style={{ margin: "0 auto 14px" }} />
          <div className={styles.pdpCraftIngGrid}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Sk key={i} width="100%" height={52} borderRadius={12} />
            ))}
          </div>
          <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
            <Sk width="86%" height={16} />
            <Sk width="74%" height={16} />
          </div>
        </section>
      </div>

      <section className={styles.pdpCraftSec}>
        <Sk width={140} height={24} style={{ margin: "0 auto 14px" }} />
        <div className={styles.pdpCraftUseGrid}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} style={{ display: "grid", gap: 6, justifyItems: "center", width: "100%" }}>
              <Sk width={72} height={72} borderRadius={999} />
              <Sk width="76%" height={15} />
            </div>
          ))}
        </div>
      </section>

      <section className={styles.pdpCraftTrust}>
        <Sk width="100%" aspectRatio="1080 / 168" borderRadius={12} />
        <div className={styles.pdpCraftChips}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Sk key={i} width="100%" height={72} borderRadius={12} />
          ))}
        </div>
      </section>

      <div className={styles.pdpCraftTwo}>
        <section className={styles.pdpCraftSec}>
          <Sk width={130} height={24} style={{ margin: "0 auto 14px" }} />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.catFaqRow}>
              <Sk width={`${66 + ((i * 11) % 24)}%`} height={18} />
              <Sk width={18} height={18} />
            </div>
          ))}
        </section>

        <section className={styles.pdpCraftSec}>
          <Sk width={160} height={24} style={{ margin: "0 auto 14px" }} />
          <div style={{ display: "grid", gap: 10 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: 14 }}>
                <Sk width="90%" height={16} />
                <Sk width="76%" height={16} />
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className={styles.pdpCraftSec}>
        <Sk width={180} height={24} style={{ margin: "0 auto 14px" }} />
        <div className={styles.pdpCraftCrossStrip}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.pdpCrossCard}>
              <Sk aspectRatio="4 / 5" borderRadius={0} />
              <div style={{ padding: 10, display: "grid", gap: 8 }}>
                <Sk width="78%" height={18} />
                <Sk width="46%" height={16} />
                <Sk width="100%" height={44} borderRadius={8} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   COLLECTIONS DIRECTORY
   ═══════════════════════════════════════════════════════════════════════════ */

export function CollectionsGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className={styles.colList} aria-busy="true">
      <span className="visually-hidden">Loading collections</span>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className={styles.colItem}>
          <div className={styles.colCard}>
            <div className={styles.colCardMedia}>
              <Sk width="100%" height="100%" borderRadius={0} />
            </div>
            <div className={styles.colCardInfo}>
              <Sk width="72%" height={20} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CollectionsPageSkeleton() {
  return (
    <section className={styles.colPage} aria-busy="true" aria-label="Loading collections page">
      <div className={styles.colPageWidth}>
        <div className={styles.colTitleWrap}>
          <Sk width="min(260px, 60%)" height={38} />
        </div>
        <CollectionsGridSkeleton count={12} />
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   SEARCH PAGE & SEARCH DIALOG & REVIEWS
   ═══════════════════════════════════════════════════════════════════════════ */

export function StoreSearchSkeleton() {
  return (
    <div aria-busy="true" aria-label="Searching storefront">
      <span className="visually-hidden">Loading search results</span>

      <Sk
        width="min(260px, 72%)"
        height={15}
        style={{ margin: "0 auto 1.75rem" }}
      />

      <Sk width={196} height={22} style={{ marginBottom: "0.85rem" }} />
      <div className={styles.searchChips}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Sk key={i} width={96 + ((i * 19) % 36)} height={32} borderRadius={999} />
        ))}
      </div>

      <Sk width={108} height={22} style={{ marginBottom: "0.85rem" }} />
      <div className={styles.searchGrid}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className={styles.searchCard}>
            <Sk aspectRatio="1 / 1" borderRadius={0} />
            <div className={styles.searchCardBody}>
              <Sk width="74%" height={18} />
              <Sk width="92%" height={13} />
              <Sk width="68%" height={13} />
              <Sk width="44%" height={16} style={{ marginTop: 6 }} />
              <div className={styles.searchCardActions}>
                <Sk width="100%" height={34} borderRadius={999} />
                <Sk width={48} height={16} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StoreSearchPageSkeleton() {
  return (
    <div className={styles.searchPage} aria-busy="true" aria-label="Loading search page">
      <div className={styles.searchInner}>
        <div className={styles.searchHeader}>
          <Sk width={132} height={13} />
          <Sk width="min(320px, 80%)" height={34} />
          <Sk width="min(540px, 100%)" height={50} borderRadius={999} />
        </div>
        <StoreSearchSkeleton />
      </div>
    </div>
  );
}

export function SearchDialogRowsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div aria-busy="true">
      <span className="visually-hidden">Searching catalog</span>
      <Sk width={100} height={22} style={{ margin: "16px 0 8px" }} />
      <div className={styles.dialogChips}>
        {Array.from({ length: 3 }).map((_, i) => (
          <Sk key={i} width={96 + i * 16} height={44} borderRadius={22} />
        ))}
      </div>
      <Sk width={96} height={22} style={{ margin: "16px 0 8px" }} />
      <div className={styles.dialogList}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={styles.dialogRow}>
            <Sk width={64} height={64} borderRadius={10} />
            <div style={{ display: "grid", gap: 6, minWidth: 0 }}>
              <Sk width="66%" height={16} />
              <Sk width="48%" height={13} />
              <Sk width="28%" height={15} />
            </div>
            <Sk width={20} height={20} borderRadius={4} />
          </div>
        ))}
      </div>
      <Sk width="100%" height={52} borderRadius={12} style={{ marginTop: 16 }} />
    </div>
  );
}

function ReviewCardSkeletonItem({ withThumb = false }: { withThumb?: boolean }) {
  return (
    <div className={styles.reviewSkeletonCard}>
      <div className={styles.reviewHeadRow}>
        <Sk width={80} height={14} />
        <Sk width={64} height={18} borderRadius={999} />
      </div>
      <div className={styles.reviewBodyRow}>
        <div style={{ flex: 1, display: "grid", gap: 6, minWidth: 0 }}>
          <Sk width="96%" height={14} />
          <Sk width="84%" height={14} />
        </div>
        {withThumb ? (
          <Sk width={64} height={64} borderRadius={8} style={{ flex: "none" }} />
        ) : null}
      </div>
      <div className={styles.reviewFootRow}>
        <Sk width={26} height={26} borderRadius={999} style={{ flex: "none" }} />
        <div style={{ flex: 1, display: "grid", gap: 4 }}>
          <Sk width="46%" height={13} />
          <Sk width="32%" height={11} />
        </div>
      </div>
    </div>
  );
}

export function ReviewCardsSkeleton({
  count = 4,
  layout = "grid",
}: {
  count?: number;
  layout?: "grid" | "strip";
}) {
  return (
    <div
      className={layout === "strip" ? styles.reviewSkeletonStrip : styles.reviewSkeletonGrid}
      aria-busy="true"
    >
      <span className="visually-hidden">Loading customer reviews</span>
      {Array.from({ length: count }).map((_, i) => (
        <ReviewCardSkeletonItem key={i} withThumb={layout === "grid" && i % 2 === 0} />
      ))}
    </div>
  );
}

/* Kept for backwards compatibility where a generic band skeleton is requested */
export function StoreSectionBandSkeleton({
  dark = false,
  cards = 4,
}: {
  dark?: boolean;
  cards?: number;
}) {
  return (
    <section className={dark ? styles.homeBandDark : styles.homeBandCream} aria-busy="true">
      <div className={styles.homeBandInner}>
        <div className={styles.homeHead}>
          <div className={styles.homeHeadText}>
            <Sk dark={dark} width="min(140px, 45%)" height={13} />
            <Sk dark={dark} width="min(360px, 85%)" height={36} />
          </div>
        </div>
        <div className={styles.homeBestGrid}>
          {Array.from({ length: cards }).map((_, i) => (
            <div
              key={i}
              className={styles.homeBestCard}
              style={dark ? { background: "rgba(36, 26, 20, 0.86)" } : undefined}
            >
              <div className={styles.homeBestMedia}>
                <Sk dark={dark} width="100%" height="100%" borderRadius={0} />
              </div>
              <div className={styles.homeBestBody}>
                <Sk dark={dark} width="72%" height={18} />
                <Sk dark={dark} width="48%" height={14} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   ADMIN SHELL & FALLBACK SKELETONS
   ═══════════════════════════════════════════════════════════════════════════ */

export function AdminShellSkeleton() {
  return (
    <div className={styles.adminShell} aria-busy="true" aria-label="Loading STC Admin">
      <span className="visually-hidden">Loading admin workspace</span>

      <header className={styles.adminTopbar}>
        <div className={styles.adminTopbarGroup}>
          <div className={clsx(styles.shimmerDark, styles.adminTopbarBrand)} aria-hidden="true" />
          <div className={clsx(styles.shimmerDark, styles.adminTopbarBadge)} aria-hidden="true" />
        </div>
        <div className={styles.adminTopbarGroup}>
          <Sk dark width={36} height={36} borderRadius={999} style={{ flex: "none" }} />
          <div className={clsx(styles.shimmerDark, styles.adminTopbarBtn)} aria-hidden="true" />
        </div>
      </header>

      <div className={styles.adminDashboard}>
        <aside className={styles.adminSidebar} aria-hidden="true">
          <Sk dark width="100%" height={36} borderRadius={6} />
          {Array.from({ length: 8 }).map((_, i) => (
            <Sk key={i} dark width={`${72 + ((i * 9) % 24)}%`} height={34} borderRadius={6} />
          ))}
        </aside>

        <div className={styles.adminMain}>
          <div className={styles.adminHeaderCard}>
            <Sk width="min(260px, 60%)" height={26} />
            <Sk width={120} height={32} borderRadius={6} />
          </div>

          <div className={styles.adminStatsGrid}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={styles.adminStatCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Sk width="55%" height={14} />
                  <Sk width={34} height={34} borderRadius={6} />
                </div>
                <Sk width={64} height={28} />
                <Sk width="72%" height={13} />
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingTop: 8 }}>
                  <Sk width={72} height={22} borderRadius={999} />
                  <Sk width={80} height={22} borderRadius={999} />
                </div>
              </div>
            ))}
          </div>

          <div className={styles.adminTableCard}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <Sk width="min(280px, 65%)" height={24} />
              <Sk width={140} height={36} borderRadius={6} />
            </div>
            <div className={styles.adminTableWrap}>
              <div className={styles.adminTableRows}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className={styles.adminTableRow}>
                    <Sk width={40} height={40} borderRadius={6} />
                    <div style={{ display: "grid", gap: 5, minWidth: 0 }}>
                      <Sk width="68%" height={15} />
                      <Sk width="46%" height={11} />
                    </div>
                    <Sk
                      width={82}
                      height={22}
                      borderRadius={999}
                      className={styles.adminTableOptionalCol}
                    />
                    <Sk width="64%" height={14} className={styles.adminTableOptionalCol} />
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <Sk width={42} height={28} borderRadius={6} />
                      <Sk width={42} height={28} borderRadius={6} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GenericPageSkeleton() {
  return (
    <div className={styles.homeBandDark} aria-busy="true" aria-label="Loading page">
      <span className="visually-hidden">Loading content</span>
      <div className={styles.homeBandInner} style={{ minHeight: "55dvh", display: "grid", placeItems: "center" }}>
        <div style={{ display: "grid", gap: 16, justifyItems: "center", width: "min(480px, 100%)" }}>
          <Sk dark width="68%" height={42} />
          <Sk dark width="44%" height={18} />
        </div>
      </div>
    </div>
  );
}

export function CollectionsFooterSkeleton() {
  return (
    <footer className={styles.colFooter} aria-busy="true" aria-label="Loading footer">
      <div className={styles.colFooterMarquee}>
        <Sk dark width="min(680px, 88%)" height={44} />
      </div>
      <div className={styles.colFooterContainer}>
        <div className={styles.colFooterTopBox}>
          <div className={styles.colFooterNewsletter}>
            <Sk dark width="78%" height={28} />
            <Sk dark width="90%" height={44} borderRadius={25} />
            <Sk dark width={160} height={34} borderRadius={25} />
          </div>
          <div className={styles.colFooterLinks}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} style={{ display: "grid", gap: 10 }}>
                <Sk dark width="68%" height={18} />
                <Sk dark width="82%" height={13} />
                <Sk dark width="72%" height={13} />
                <Sk dark width="64%" height={13} />
              </div>
            ))}
          </div>
        </div>
        <div className={styles.colFooterBottom}>
          <div style={{ display: "grid", gap: 10, width: "min(200px, 100%)" }}>
            <Sk dark width={150} height={16} />
            <Sk dark width={176} height={16} />
          </div>
          <Sk dark width={170} height={100} borderRadius={12} style={{ flex: "none" }} />
          <div style={{ display: "grid", gap: 8, width: "min(260px, 100%)", justifyItems: "end" }}>
            <Sk dark width={96} height={18} />
            <Sk dark width="92%" height={13} />
            <Sk dark width="76%" height={13} />
          </div>
        </div>
      </div>
    </footer>
  );
}

export function RouteSkeletonFallback({ pathname }: { pathname: string }) {
  if (pathname === "/") return <StoreHomeSkeleton />;
  if (pathname === "/collections") return <CollectionsPageSkeleton />;
  if (pathname === "/collections/body-perfume") return <StorePerfumeSkeleton />;
  if (pathname.startsWith("/collections/")) {
    return (
      <StoreCatalogSkeleton
        cardCount={pathname.includes("incense-sticks") ? 8 : 6}
        showFilterBar
      />
    );
  }
  if (pathname.startsWith("/pages/")) return <StoreOfferSkeleton />;
  if (pathname.startsWith("/products/")) return <StorePdpSkeleton />;
  if (pathname === "/search") return <StoreSearchPageSkeleton />;
  if (pathname.startsWith("/admin")) return <AdminShellSkeleton />;
  return <GenericPageSkeleton />;
}
