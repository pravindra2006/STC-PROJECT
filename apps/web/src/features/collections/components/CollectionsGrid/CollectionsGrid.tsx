import clsx from "clsx";
import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router";
import {
  CollectionsGridSkeleton,
  StoreEmptyState,
  StoreErrorState,
} from "@/components/ui/StateFeedback";
import { useStorefrontCollections } from "@/features/storefront";
import { resolveDisplayMediaUrl } from "@/lib/media";
import type { CollectionItem } from "../../types";
import { CollectionCard } from "../CollectionCard";
import { CollectionsPagination } from "../CollectionsPagination";
import styles from "./CollectionsGrid.module.css";

export function CollectionsGrid() {
  const [searchParams] = useSearchParams();
  const rawPage = Number(searchParams.get("page") ?? "1");
  const currentPage = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;

  const { data, isPending, isError, error, refetch, isFetching } =
    useStorefrontCollections(currentPage, 12);
  const listRef = useRef<HTMLUListElement>(null);

  const items: CollectionItem[] = (data?.items ?? []).map((col) => ({
    id: col.id,
    title: col.title,
    href: col.href,
    image: col.imageUrl
      ? resolveDisplayMediaUrl(col.imageUrl, "collections", col.id)
      : null,
    alt: col.imageAlt ?? col.title,
    width: col.imageWidth ?? undefined,
    height: col.imageHeight ?? undefined,
  }));

  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl || items.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;

    const els = Array.from(listEl.children) as HTMLElement[];
    const belowFoldItems = els.slice(8);
    if (belowFoldItems.length === 0) return;

    const offscreenClass = styles.offscreen;
    const revealedClass = styles.revealed;
    if (!offscreenClass || !revealedClass) return;

    const io = new IntersectionObserver(
      (entries, observer) => {
        let order = 0;
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            const target = entry.target as HTMLElement;
            target.style.setProperty("--reveal-order", String(order));
            target.classList.remove(offscreenClass);
            target.classList.add(revealedClass);
            order += 1;
            observer.unobserve(target);
          }
        }
      },
      { rootMargin: "0px 0px -40px 0px" },
    );

    for (const el of belowFoldItems) {
      el.classList.add(offscreenClass);
      io.observe(el);
    }

    return () => io.disconnect();
  }, [items.length]);

  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <section className={styles.section}>
      <div className={styles.pageWidth}>
        <h1 className={styles.title}>{data?.page?.heading ?? "Collections"}</h1>

        {isPending && !data ? (
          <CollectionsGridSkeleton count={8} />
        ) : isError ? (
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
          <ul ref={listRef} className={clsx(styles.grid, styles.list)} role="list">
            {items.map((item, index) => (
              <li key={item.id} className={styles.item}>
                <CollectionCard item={item} eager={index < 4} />
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 ? (
          <CollectionsPagination currentPage={currentPage} totalPages={totalPages} />
        ) : null}
      </div>
    </section>
  );
}
