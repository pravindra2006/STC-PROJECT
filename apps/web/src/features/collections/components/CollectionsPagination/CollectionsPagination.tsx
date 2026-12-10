import clsx from "clsx";
import { useSearchParams } from "react-router";
import { CaretIcon, StoreLink } from "@/features/storefront";
import { COLLECTION_PAGES } from "../../data/collections";
import styles from "./CollectionsPagination.module.css";

export function CollectionsPagination() {
  const [searchParams] = useSearchParams();
  const requestedPage = Number(searchParams.get("page") ?? "1");
  const currentPage = COLLECTION_PAGES.some((p) => p.page === requestedPage)
    ? requestedPage
    : 1;
  const nextPage = COLLECTION_PAGES.find((p) => p.page === currentPage + 1);

  return (
    <div className={styles.paginationWrapper} data-page={currentPage}>
      <nav className={styles.pagination} aria-label="Pagination">
        <ul className={styles.list} role="list">
          {COLLECTION_PAGES.map((page) => {
            const isCurrent = page.page === currentPage;
            return (
              <li key={page.page}>
                {isCurrent ? (
                  <a
                    role="link"
                    aria-disabled="true"
                    className={clsx(styles.item, styles.current)}
                    aria-current="page"
                    aria-label={`Page ${page.page}`}
                  >
                    {page.label}
                  </a>
                ) : (
                  <StoreLink
                    href={page.href ?? `/collections?page=${page.page}`}
                    className={styles.item}
                    aria-label={`Page ${page.page}`}
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  >
                    {page.label}
                  </StoreLink>
                )}
              </li>
            );
          })}
          {nextPage ? (
            <li>
              <StoreLink
                href={nextPage.href ?? `/collections?page=${nextPage.page}`}
                className={clsx(styles.item, styles.next, styles.arrowLink)}
                aria-label="Next page"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              >
                <span className={styles.caretWrap}>
                  <CaretIcon className={styles.caretIcon} />
                </span>
              </StoreLink>
            </li>
          ) : null}
        </ul>
      </nav>
    </div>
  );
}
