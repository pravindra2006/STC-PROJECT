import clsx from "clsx";
import { lazy, Suspense } from "react";
import { Outlet, ScrollRestoration, useMatches } from "react-router";
import { LoadingFallback } from "@/components/feedback/LoadingFallback";
import {
  AnnouncementBar,
  DesktopHeader,
  MobileHeader,
  StorefrontFooter,
} from "@/features/storefront";
import { useUiStore } from "@/stores/ui.store";
import styles from "./RootLayout.module.css";

interface LayoutHandle {
  surface?: "dark" | "light" | "parchment";
  footer?: "storefront" | "collections";
}

function readLayoutHandle(matches: ReturnType<typeof useMatches>): LayoutHandle {
  let surface: LayoutHandle["surface"] = "dark";
  let footer: LayoutHandle["footer"] = "storefront";

  for (const match of matches) {
    const handle = match.handle;
    if (typeof handle === "object" && handle !== null) {
      if (
        "surface" in handle &&
        (handle.surface === "dark" ||
          handle.surface === "light" ||
          handle.surface === "parchment")
      ) {
        surface = handle.surface;
      }
      if (
        "footer" in handle &&
        (handle.footer === "storefront" || handle.footer === "collections")
      ) {
        footer = handle.footer;
      }
    }
  }

  return { surface, footer };
}

const LazyCollectionsFooter = lazy(() =>
  import("@/features/collections/components/CollectionsFooter").then((m) => ({
    default: m.CollectionsFooter,
  })),
);

const LazyMobileMenuDrawer = lazy(() =>
  import("@/features/storefront/components/MobileMenuDrawer").then((m) => ({
    default: m.MobileMenuDrawer,
  })),
);

const LazySearchDialog = lazy(() =>
  import("@/features/storefront/components/SearchDialog").then((m) => ({
    default: m.SearchDialog,
  })),
);

const LazyCartDrawer = lazy(() =>
  import("@/features/storefront/components/CartDrawer").then((m) => ({
    default: m.CartDrawer,
  })),
);

export function RootLayout() {
  const hasOpenedNav = useUiStore((s) => s.hasOpenedNav);
  const isSearchOpen = useUiStore((s) => s.isSearchOpen);
  const isCartOpen = useUiStore((s) => s.isCartOpen);
  const matches = useMatches();
  const { surface, footer } = readLayoutHandle(matches);

  return (
    <div
      id="top"
      className={clsx(
        styles.shell,
        surface === "light" && styles.shellLight,
        surface === "parchment" && styles.shellParchment,
      )}
    >
      <a className={`visually-hidden ${styles.skipLink}`} href="#MainContent">
        Skip to content
      </a>

      <AnnouncementBar />
      <MobileHeader />
      <DesktopHeader />

      <main id="MainContent" className={styles.main}>
        <Suspense fallback={<LoadingFallback />}>
          <Outlet />
        </Suspense>
      </main>

      {footer === "collections" ? (
        <Suspense fallback={null}>
          <LazyCollectionsFooter />
        </Suspense>
      ) : (
        <StorefrontFooter />
      )}

      <Suspense fallback={null}>
        {hasOpenedNav ? <LazyMobileMenuDrawer /> : null}
        {isSearchOpen ? <LazySearchDialog /> : null}
        {isCartOpen ? <LazyCartDrawer /> : null}
      </Suspense>

      <ScrollRestoration />
    </div>
  );
}
