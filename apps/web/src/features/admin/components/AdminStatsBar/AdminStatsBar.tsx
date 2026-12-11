import clsx from "clsx";
import { useAdminStats } from "../../api";
import type { AdminTabId } from "../../navigation";
import { AdminNavIcon } from "../AdminIcons";
import { adminSharedStyles as shared } from "../shared";
import styles from "./AdminStatsBar.module.css";

function StatCardLoadingBody({ pillWidths }: { pillWidths: readonly number[] }) {
  return (
    <>
      <div className={clsx(shared.skeleton, styles.valueSkeleton)} aria-hidden="true" />
      <div className={clsx(shared.skeleton, styles.subSkeleton)} aria-hidden="true" />
      <div className={styles.pills} aria-hidden="true">
        {pillWidths.map((w, idx) => (
          <span
            key={idx}
            className={clsx(shared.skeleton, styles.pillSkeleton)}
            style={{ width: w }}
          />
        ))}
      </div>
    </>
  );
}

export function AdminStatsBar({
  onSelectTab,
}: {
  onSelectTab: (tab: AdminTabId) => void;
}) {
  const { data: stats, isLoading } = useAdminStats();

  const cat = stats?.catalog;
  const off = stats?.offers;
  const cms = stats?.cms;
  const com = stats?.community;

  return (
    <section
      className={styles.grid}
      aria-label="Storefront Overview Metrics"
      aria-busy={isLoading}
    >
      <button
        type="button"
        className={styles.card}
        onClick={() => onSelectTab("products")}
      >
        <div className={styles.header}>
          <span className={styles.label}>Catalog &amp; Variants</span>
          <span className={styles.icon}>
            <AdminNavIcon name="products" size={17} />
          </span>
        </div>
        {isLoading ? (
          <StatCardLoadingBody pillWidths={[72, 84, 68]} />
        ) : (
          <>
            <div className={styles.value}>{cat?.totalProducts ?? 0}</div>
            <div className={styles.sub}>
              {cat?.totalCategories ?? 0} categories &middot; {cat?.totalCollections ?? 0}{" "}
              collections
            </div>
            <div className={styles.pills}>
              <span className={clsx(styles.pill, styles.pillSuccess)}>
                Active: {cat?.activeProducts ?? 0}
              </span>
              <span className={styles.pill}>Variants: {cat?.totalVariants ?? 0}</span>
              {(cat?.lowStockVariants ?? 0) > 0 ? (
                <span className={clsx(styles.pill, styles.pillWarn)}>
                  Low stock: {cat?.lowStockVariants}
                </span>
              ) : null}
              {(cat?.outOfStockVariants ?? 0) > 0 ? (
                <span className={clsx(styles.pill, styles.pillDanger)}>
                  OOS: {cat?.outOfStockVariants}
                </span>
              ) : null}
            </div>
          </>
        )}
      </button>

      <button type="button" className={styles.card} onClick={() => onSelectTab("offers")}>
        <div className={styles.header}>
          <span className={styles.label}>Offers &amp; Bundles</span>
          <span className={styles.icon}>
            <AdminNavIcon name="offers" size={17} />
          </span>
        </div>
        {isLoading ? (
          <StatCardLoadingBody pillWidths={[70, 92, 76]} />
        ) : (
          <>
            <div className={styles.value}>{off?.totalOffers ?? 0}</div>
            <div className={styles.sub}>Build-a-box &amp; promotional campaigns</div>
            <div className={styles.pills}>
              <span className={clsx(styles.pill, styles.pillSuccess)}>
                Active: {off?.activeOffers ?? 0}
              </span>
              <span className={styles.pill}>Box Builders: {off?.buildABoxOffers ?? 0}</span>
              <span className={styles.pill}>Bundles: {off?.bundleOffers ?? 0}</span>
            </div>
          </>
        )}
      </button>

      <button type="button" className={styles.card} onClick={() => onSelectTab("pages")}>
        <div className={styles.header}>
          <span className={styles.label}>Storefront CMS</span>
          <span className={styles.icon}>
            <AdminNavIcon name="pages" size={17} />
          </span>
        </div>
        {isLoading ? (
          <StatCardLoadingBody pillWidths={[68, 76, 66]} />
        ) : (
          <>
            <div className={styles.value}>{cms?.totalSections ?? 0}</div>
            <div className={styles.sub}>
              {cms?.totalPages ?? 0} pages &middot; {cms?.totalNavGroups ?? 0} nav groups
            </div>
            <div className={styles.pills}>
              <span className={styles.pill}>Slides: {cms?.totalSlides ?? 0}</span>
              <span className={clsx(styles.pill, styles.pillSuccess)}>
                Ticker: {cms?.activeAnnouncements ?? 0}
              </span>
              <span className={styles.pill}>Trust: {cms?.totalTrustFacts ?? 0}</span>
            </div>
          </>
        )}
      </button>

      <button
        type="button"
        className={styles.card}
        onClick={() => onSelectTab("reviews")}
      >
        <div className={styles.header}>
          <span className={styles.label}>Community &amp; Team</span>
          <span className={styles.icon}>
            <AdminNavIcon name="reviews" size={17} />
          </span>
        </div>
        {isLoading ? (
          <StatCardLoadingBody pillWidths={[84, 78, 72]} />
        ) : (
          <>
            <div className={styles.value}>{com?.totalReviews ?? 0}</div>
            <div className={styles.sub}>
              {com?.totalFaqs ?? 0} FAQs &middot; {com?.totalUsers ?? 0} users (
              {com?.adminUsers ?? 0} admin)
            </div>
            <div className={styles.pills}>
              <span className={clsx(styles.pill, styles.pillSuccess)}>
                Approved: {com?.approvedReviews ?? 0}
              </span>
              <span className={styles.pill}>Featured: {com?.featuredReviews ?? 0}</span>
              {(com?.pendingReviews ?? 0) > 0 ? (
                <span className={clsx(styles.pill, styles.pillWarn)}>
                  Pending: {com?.pendingReviews}
                </span>
              ) : null}
            </div>
          </>
        )}
      </button>
    </section>
  );
}
