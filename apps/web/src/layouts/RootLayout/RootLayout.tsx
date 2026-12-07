import { Suspense } from "react";
import { Link, Outlet, ScrollRestoration } from "react-router";
import { LoadingFallback } from "@/components/feedback/LoadingFallback";
import styles from "./RootLayout.module.css";

export function RootLayout() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          <Link to="/" className={styles.brand}>
            STC
          </Link>
          <nav aria-label="Main">{/* nav links */}</nav>
        </div>
      </header>

      <main className={`container ${styles.main}`}>
        <Suspense fallback={<LoadingFallback />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className={styles.footer}>
        <div className="container">© {new Date().getFullYear()} STC</div>
      </footer>
      <ScrollRestoration />
    </div>
  );
}
