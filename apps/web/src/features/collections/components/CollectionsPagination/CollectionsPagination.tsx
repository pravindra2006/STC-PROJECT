import clsx from "clsx";
import { CaretIcon, StoreLink } from "@/features/storefront";
import styles from "./CollectionsPagination.module.css";

export function CollectionsPagination({
  currentPage = 1,
  totalPages = 1,
}: {
  currentPage?: number;
  totalPages?: number;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, idx) => ({
    page: idx + 1,
    label: String(idx + 1),
    href: idx === 0 ? "/collections" : `/collections?page=${idx + 1}`,
  }));
  const nextPage = pages.find((p) => p.page === currentPage + 1);

  return (
    <div className={styles.paginationWrapper} data-page={currentPage}>
      <nav className={styles.pagination} aria-label="Pagination">
        <ul className={styles.list} role="list">
          {pages.map((page) => {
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
                    href={page.href}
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
                href={nextPage.href}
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
