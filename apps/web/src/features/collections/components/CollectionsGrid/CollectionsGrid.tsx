import clsx from "clsx";
import { useEffect, useMemo } from "react";
import { useInView } from "react-intersection-observer";
import {
  CollectionsGridSkeleton,
  StoreEmptyState,
  StoreErrorState,
} from "@/components/ui/StateFeedback";
import { useInfiniteStorefrontCollections } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import type { CollectionItem } from "../../types";
import { CollectionCard } from "../CollectionCard";
import styles from "./CollectionsGrid.module.css";

export function CollectionsGrid() {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteStorefrontCollections(12);

  // Buffer 1200px (~1.5 viewports) ahead of the bottom sentinel so the next batch loads before scroll reaches it.
  const { ref: loadMoreSentinelRef, inView: nearBottom } = useInView({
    rootMargin: "1200px 0px",
    threshold: 0,
  });

  useEffect(() => {
    if (nearBottom && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [nearBottom, hasNextPage, isFetchingNextPage, fetchNextPage]);

  const pages = useMemo(() => data?.pages ?? [], [data?.pages]);
  const firstPage = pages[0];

  const items: CollectionItem[] = useMemo(
    () =>
      pages.flatMap((page) =>
        page.items.map((col) => ({
          id: col.id,
          title: col.title,
          href: col.href,
          image: col.imageUrl
            ? resolveDisplayMediaUrl(col.imageUrl, "collections", col.id)
            : null,
          alt: col.imageAlt ?? col.title,
          width: col.imageWidth ?? undefined,
          height: col.imageHeight ?? undefined,
        })),
      ),
    [pages],
  );

  return (
    <section className={styles.section}>
      <div className={styles.pageWidth}>
        <h1 className={styles.title}>{firstPage?.page?.heading ?? "Collections"}</h1>

        {isPending && pages.length === 0 ? (
          <CollectionsGridSkeleton count={12} />
        ) : isError && pages.length === 0 ? (
          <StoreErrorState
            title="Unable to load collections"
            description={
              error instanceof Error
                ? error.message
                : "Please check your connection and try again."
            }
            onRetry={() => void refetch()}
            isRetrying={isFetching}
            secondaryHref="/"
            secondaryLabel="Back to Home"
          />
        ) : items.length === 0 ? (
          <StoreEmptyState
            title="No collections available"
            description="No active collections were found right now."
            actionLabel="Return Home"
            actionHref="/"
          />
        ) : (
          <>
            <ul className={clsx(styles.grid, styles.list)} role="list">
              {items.map((item, index) => (
                <li key={item.id} className={styles.item}>
                  <CollectionCard item={item} eager={index < 4} />
                </li>
              ))}
            </ul>

            {isFetchingNextPage ? (
              <div style={{ marginTop: 24 }}>
                <CollectionsGridSkeleton count={4} />
              </div>
            ) : null}

            {hasNextPage ? (
              <div
                ref={loadMoreSentinelRef}
                style={{
                  display: "flex",
                  justifyContent: "center",
                  padding: "28px 0 12px",
                }}
              >
                {!isFetchingNextPage ? (
                  <button
                    type="button"
                    onClick={() => void fetchNextPage()}
                    style={{
                      padding: "10px 24px",
                      borderRadius: 999,
                      border: "1px solid currentColor",
                      background: "transparent",
                      color: "inherit",
                      font: "600 14px / 20px var(--font-ui)",
                      cursor: "pointer",
                    }}
                  >
                    Load more collections
                  </button>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
