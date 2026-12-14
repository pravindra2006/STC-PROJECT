import { createBrowserRouter, Outlet } from "react-router";
import { RouteErrorFallback } from "@/components/feedback";
import { RouteSkeletonFallback } from "@/components/ui/StateFeedback";
import { RequireAuth } from "@/features/auth";
import { RootLayout } from "@/layouts/RootLayout";

function lazyPage<T extends { default: React.ComponentType }>(
  loader: () => Promise<T>,
  pathnameForSkeleton: string,
) {
  return async () => {
    const mod = await loader();
    return {
      Component: mod.default,
      HydrateFallback: () => <RouteSkeletonFallback pathname={pathnameForSkeleton} />,
    };
  };
}

export const router = createBrowserRouter([
  {
    path: "/login",
    errorElement: <RouteErrorFallback />,
    lazy: lazyPage(() => import("@/pages/login/LoginPage"), "/login"),
  },
  {
    path: "/admin",
    errorElement: <RouteErrorFallback />,
    element: (
      <RequireAuth role="ADMIN">
        <Outlet />
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        lazy: lazyPage(() => import("@/pages/admin/AdminPage"), "/admin"),
      },
    ],
  },
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <RouteErrorFallback />,
    children: [
      {
        index: true,
        handle: { surface: "dark", stickyHeader: true },
        lazy: lazyPage(() => import("@/pages/home/HomePage"), "/"),
      },
      {
        path: "products",
        handle: { surface: "parchment", stickyHeader: true },
        lazy: lazyPage(() => import("@/pages/products/ProductsPage"), "/products"),
      },
      {
        path: "products/:slug",
        handle: { surface: "light", stickyHeader: true },
        lazy: lazyPage(() => import("@/pages/product-detail/ProductDetailPage"), "/products/item"),
      },
      {
        path: "search",
        handle: { surface: "dark", stickyHeader: true },
        lazy: lazyPage(() => import("@/pages/search/SearchPage"), "/search"),
      },
      {
        path: "profile",
        handle: { surface: "parchment", stickyHeader: true },
        lazy: lazyPage(() => import("@/pages/profile/ProfilePage"), "/profile"),
      },
      {
        path: "account",
        handle: { surface: "parchment", stickyHeader: true },
        lazy: lazyPage(() => import("@/pages/profile/ProfilePage"), "/profile"),
      },
      {
        path: "*",
        handle: { surface: "dark", stickyHeader: true },
        lazy: lazyPage(() => import("@/pages/not-found/NotFoundPage"), "/404"),
      },
    ],
  },
]);
