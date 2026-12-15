import clsx from "clsx";
import { toAdminErrorMessage, useAdminStats } from "../../api";
import type { AdminCatalogFocus, AdminTabId } from "../../navigation";
import { AdminNavIcon } from "../AdminIcons";
import { AdminQueryError, adminSharedStyles as shared } from "../shared";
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
  onSelectTab: (tab: AdminTabId, focus?: AdminCatalogFocus) => void;
}) {
  const { data: stats, isLoading, isError, error, refetch, isFetching } = useAdminStats();
  const counts = stats?.counts;

  if (isError) {
    return (
      <AdminQueryError
        title="Could not load dashboard overview"
        description={toAdminErrorMessage(error)}
        isRetrying={isFetching}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <section
      className={styles.grid}
      aria-label="Storefront Overview Metrics"
      aria-busy={isLoading}
    >
      <button
        type="button"
        className={styles.card}
        onClick={() => onSelectTab("catalog", "categories")}
      >
        <div className={styles.header}>
          <span className={styles.label}>Categories</span>
          <span className={styles.icon}>
            <AdminNavIcon name="categories" size={17} />
          </span>
        </div>
        {isLoading ? (
          <StatCardLoadingBody pillWidths={[76, 86]} />
        ) : (
          <>
            <div className={styles.value}>{counts?.categories ?? 0}</div>
            <div className={styles.sub}>Groups in menu &amp; product dropdown</div>
            <div className={styles.pills}>
              <span className={clsx(styles.pill, styles.pillSuccess)}>
                Active: {counts?.activeCategories ?? 0}
              </span>
              <span className={styles.pill}>
                Hidden: {(counts?.categories ?? 0) - (counts?.activeCategories ?? 0)}
              </span>
            </div>
          </>
        )}
      </button>

      <button
        type="button"
        className={styles.card}
        onClick={() => onSelectTab("catalog", "products")}
      >
        <div className={styles.header}>
          <span className={styles.label}>Incense Products</span>
          <span className={styles.icon}>
            <AdminNavIcon name="products" size={17} />
          </span>
        </div>
        {isLoading ? (
          <StatCardLoadingBody pillWidths={[76, 86]} />
        ) : (
          <>
            <div className={styles.value}>{counts?.products ?? 0}</div>
            <div className={styles.sub}>Incense sticks &amp; multi-packs</div>
            <div className={styles.pills}>
              <span className={clsx(styles.pill, styles.pillSuccess)}>
                Live: {counts?.activeProducts ?? 0}
              </span>
              <span className={styles.pill}>
                Hidden: {(counts?.products ?? 0) - (counts?.activeProducts ?? 0)}
              </span>
            </div>
          </>
        )}
      </button>

      <button
        type="button"
        className={styles.card}
        onClick={() => onSelectTab("offers")}
      >
        <div className={styles.header}>
          <span className={styles.label}>Cart Offers</span>
          <span className={styles.icon}>
            <AdminNavIcon name="offers" size={17} />
          </span>
        </div>
        {isLoading ? (
          <StatCardLoadingBody pillWidths={[80, 96]} />
        ) : (
          <>
            <div className={styles.value}>{counts?.offers ?? 0}</div>
            <div className={styles.sub}>Pack-count &amp; cart-value discounts</div>
            <div className={styles.pills}>
              <span className={clsx(styles.pill, styles.pillSuccess)}>
                Active: {counts?.activeOffers ?? 0}
              </span>
              <span className={styles.pill}>Applied in Shopping Bag</span>
            </div>
          </>
        )}
      </button>

      <button
        type="button"
        className={styles.card}
        onClick={() => onSelectTab("reviews-faqs")}
      >
        <div className={styles.header}>
          <span className={styles.label}>Reviews &amp; Storefront</span>
          <span className={styles.icon}>
            <AdminNavIcon name="reviews" size={17} />
          </span>
        </div>
        {isLoading ? (
          <StatCardLoadingBody pillWidths={[74, 74, 68]} />
        ) : (
          <>
            <div className={styles.value}>{counts?.reviews ?? 0}</div>
            <div className={styles.sub}>
              {counts?.faqs ?? 0} FAQs · {counts?.scentPlaces ?? 0} scent spaces
            </div>
            <div className={styles.pills}>
              {(counts?.pendingReviews ?? 0) > 0 ? (
                <span className={clsx(styles.pill, styles.pillWarn)}>
                  Needs Review: {counts?.pendingReviews}
                </span>
              ) : (
                <span className={clsx(styles.pill, styles.pillSuccess)}>
                  All Reviews Live
                </span>
              )}
              <span className={styles.pill}>Accounts: {counts?.users ?? 0}</span>
            </div>
          </>
        )}
      </button>
    </section>
  );
}
