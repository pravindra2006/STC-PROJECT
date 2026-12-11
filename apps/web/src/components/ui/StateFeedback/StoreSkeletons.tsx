import clsx from "clsx";
import styles from "./StateFeedback.module.css";

function SkeletonBox({
  width = "100%",
  height,
  aspectRatio,
  dark = false,
  borderRadius,
}: {
  width?: string | number;
  height?: string | number;
  aspectRatio?: string;
  dark?: boolean;
  borderRadius?: number;
}) {
  return (
    <div
      className={dark ? styles.shimmerDark : styles.shimmer}
      aria-hidden="true"
      style={{
        width,
        height,
        aspectRatio,
        borderRadius,
      }}
    />
  );
}

export function StoreHomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading homepage">
      <span className="visually-hidden">Loading STC storefront</span>
      <div style={{ background: "#2b1a15", padding: "36px 20px 52px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gap: 24 }}>
          <SkeletonBox dark height={420} borderRadius={16} />
          <SkeletonBox dark height={40} borderRadius={999} />
        </div>
      </div>
      <div className={styles.wrap}>
        <div className={styles.centerHeader}>
          <SkeletonBox width="35%" height={14} />
          <SkeletonBox width="68%" height={30} />
        </div>
        <div className={clsx(styles.cardGrid, styles.cardGridFour)}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.cardSkeleton}>
              <SkeletonBox aspectRatio="4 / 5" />
              <div className={styles.cardSkeletonBody}>
                <SkeletonBox width="70%" height={18} />
                <SkeletonBox width="45%" height={14} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StoreCatalogSkeleton({
  cardCount = 8,
  showFilterBar = true,
}: {
  cardCount?: number;
  showFilterBar?: boolean;
}) {
  return (
    <div className={styles.wrap} aria-busy="true" aria-label="Loading collection">
      <span className="visually-hidden">Loading products</span>
      <div className={styles.centerHeader}>
        <SkeletonBox width={140} height={14} borderRadius={999} />
        <SkeletonBox width="80%" height={36} />
        <SkeletonBox width="60%" height={18} />
      </div>
      {showFilterBar ? (
        <div className={styles.pillsRow}>
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonBox key={i} width={96} height={34} borderRadius={999} />
          ))}
        </div>
      ) : null}
      <div className={clsx(styles.cardGrid, styles.cardGridFour)}>
        {Array.from({ length: cardCount }).map((_, i) => (
          <div key={i} className={styles.cardSkeleton}>
            <SkeletonBox aspectRatio="1 / 1" />
            <div className={styles.cardSkeletonBody}>
              <SkeletonBox width="45%" height={12} />
              <SkeletonBox width="78%" height={20} />
              <SkeletonBox width="92%" height={14} />
              <SkeletonBox width="50%" height={16} />
              <SkeletonBox height={40} borderRadius={10} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StoreOfferSkeleton() {
  return (
    <div className={styles.wrap} aria-busy="true" aria-label="Loading offer builder">
      <span className="visually-hidden">Loading offer campaign</span>
      <SkeletonBox height={180} borderRadius={16} />
      <div style={{ height: 22 }} />
      <div className={styles.pillsRow}>
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonBox key={i} width={92} height={34} borderRadius={999} />
        ))}
      </div>
      <div className={styles.offerLayout}>
        <div className={styles.cardGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={styles.cardSkeleton}>
              <SkeletonBox aspectRatio="1 / 1" />
              <div className={styles.cardSkeletonBody}>
                <SkeletonBox width="72%" height={18} />
                <SkeletonBox width="55%" height={14} />
                <SkeletonBox height={38} borderRadius={10} />
              </div>
            </div>
          ))}
        </div>
        <div className={styles.cardSkeleton} style={{ padding: 18 }}>
          <SkeletonBox width="60%" height={20} />
          <SkeletonBox height={8} borderRadius={999} />
          <SkeletonBox height={90} />
          <SkeletonBox height={44} borderRadius={10} />
        </div>
      </div>
    </div>
  );
}

export function StorePdpSkeleton() {
  return (
    <div className={styles.pdpLayout} aria-busy="true" aria-label="Loading product details">
      <span className="visually-hidden">Loading product page</span>
      <div>
        <SkeletonBox aspectRatio="4 / 5" borderRadius={14} />
        <div className={styles.thumbsRow}>
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBox key={i} width={68} height={68} borderRadius={10} />
          ))}
        </div>
      </div>
      <div className={styles.pdpBuyCol}>
        <SkeletonBox width="82%" height={34} />
        <SkeletonBox width="45%" height={18} />
        <SkeletonBox width="55%" height={22} />
        <div className={styles.variantRow}>
          <SkeletonBox height={82} borderRadius={12} />
          <SkeletonBox height={82} borderRadius={12} />
          <SkeletonBox height={82} borderRadius={12} />
        </div>
        <SkeletonBox height={130} borderRadius={14} />
        <SkeletonBox height={78} borderRadius={12} />
      </div>
    </div>
  );
}

export function StoreSearchSkeleton() {
  return (
    <div aria-busy="true" aria-label="Searching storefront">
      <span className="visually-hidden">Loading search results</span>
      <div className={styles.pillsRow} style={{ justifyContent: "flex-start" }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonBox key={i} width={116} height={34} borderRadius={999} />
        ))}
      </div>
      <div className={clsx(styles.cardGrid, styles.cardGridFour)}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className={styles.cardSkeleton}>
            <SkeletonBox aspectRatio="1 / 1" />
            <div className={styles.cardSkeletonBody}>
              <SkeletonBox width="75%" height={18} />
              <SkeletonBox width="90%" height={13} />
              <SkeletonBox width="45%" height={16} />
              <SkeletonBox height={36} borderRadius={999} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CollectionsGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className={clsx(styles.cardGrid, styles.cardGridFour)} aria-busy="true">
      <span className="visually-hidden">Loading collections</span>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className={styles.cardSkeleton}>
          <SkeletonBox aspectRatio="4 / 5" />
          <div className={styles.cardSkeletonBody}>
            <SkeletonBox width="75%" height={18} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SearchDialogRowsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={styles.dialogList} aria-busy="true">
      <span className="visually-hidden">Searching catalog</span>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={styles.dialogRow}>
          <SkeletonBox width={54} height={54} borderRadius={10} />
          <div style={{ flex: 1, display: "grid", gap: 6 }}>
            <SkeletonBox width="62%" height={16} />
            <SkeletonBox width="40%" height={13} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReviewCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={styles.reviewSkeletonGrid} aria-busy="true">
      <span className="visually-hidden">Loading customer reviews</span>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={styles.reviewSkeletonCard}>
          <div className={styles.dialogRow}>
            <SkeletonBox width={34} height={34} borderRadius={999} />
            <div style={{ flex: 1, display: "grid", gap: 5 }}>
              <SkeletonBox width="50%" height={14} />
              <SkeletonBox width="35%" height={12} />
            </div>
          </div>
          <SkeletonBox width="32%" height={14} />
          <SkeletonBox height={14} />
          <SkeletonBox width="84%" height={14} />
        </div>
      ))}
    </div>
  );
}

export function StoreSectionBandSkeleton({
  dark = false,
  cards = 4,
}: {
  dark?: boolean;
  cards?: number;
}) {
  return (
    <div
      style={dark ? { background: "#17110d", padding: "36px 20px" } : { paddingBlock: 18 }}
      aria-busy="true"
    >
      <div className={styles.wrap}>
        <div className={styles.centerHeader}>
          <SkeletonBox dark={dark} width="26%" height={14} />
          <SkeletonBox dark={dark} width="54%" height={28} />
        </div>
        <div className={styles.cardGrid}>
          {Array.from({ length: cards }).map((_, i) => (
            <div key={i} className={styles.cardSkeleton}>
              <SkeletonBox dark={dark} aspectRatio="4 / 5" />
              <div className={styles.cardSkeletonBody}>
                <SkeletonBox dark={dark} width="70%" height={16} />
                <SkeletonBox dark={dark} width="45%" height={13} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
