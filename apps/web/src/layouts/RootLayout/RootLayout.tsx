import { lazy, Suspense, useEffect } from "react";
import { Outlet, useLocation, useMatches } from "react-router";
import {
  AnnouncementBar,
  DesktopHeader,
  MobileHeader,
  StorefrontFooter,
  useStorefrontShell,
} from "@/features/storefront";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useUiStore } from "@/stores/ui.store";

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

type RouteHandle = {
  surface?: "dark" | "parchment" | "light";
  stickyHeader?: boolean;
};

export function RootLayout() {
  const { pathname, hash, search } = useLocation();
  const matches = useMatches();
  const isMobile = useMediaQuery("(max-width: 989px)");

  const isNavOpen = useUiStore((s) => s.isNavOpen);
  const isSearchOpen = useUiStore((s) => s.isSearchOpen);
  const isCartOpen = useUiStore((s) => s.isCartOpen);
  const closeAllOverlays = useUiStore((s) => s.closeAllOverlays);

  const shellQuery = useStorefrontShell();

  const surface =
    [...matches]
      .reverse()
      .map((m) => (m.handle as RouteHandle | undefined)?.surface)
      .find(Boolean) ?? "dark";

  const stickyHeader =
    [...matches]
      .reverse()
      .map((m) => (m.handle as RouteHandle | undefined)?.stickyHeader)
      .find((v) => v !== undefined) ?? true;

  useEffect(() => {
    closeAllOverlays();
  }, [pathname, search, closeAllOverlays]);

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      return;
    }
    const id = hash.slice(1);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }, [pathname, hash]);

  useEffect(() => {
    if (surface === "parchment") {
      document.documentElement.style.background = "var(--surface-parchment)";
    } else if (surface === "light") {
      document.documentElement.style.background = "var(--surface-card)";
    } else {
      document.documentElement.style.background = "var(--surface-black)";
    }
    return () => {
      document.documentElement.style.background = "";
    };
  }, [surface]);

  return (
    <>
      <AnnouncementBar slides={shellQuery.data?.announcements} />

      {isMobile ? <MobileHeader sticky={stickyHeader} /> : <DesktopHeader sticky={stickyHeader} />}

      <main id="main-content" className="app-main">
        <Outlet />
      </main>

      <StorefrontFooter />

      {isMobile && isNavOpen ? (
        <Suspense fallback={null}>
          <LazyMobileMenuDrawer />
        </Suspense>
      ) : null}
      {isSearchOpen ? (
        <Suspense fallback={null}>
          <LazySearchDialog />
        </Suspense>
      ) : null}
      {isCartOpen ? (
        <Suspense fallback={null}>
          <LazyCartDrawer />
        </Suspense>
      ) : null}
    </>
  );
}
