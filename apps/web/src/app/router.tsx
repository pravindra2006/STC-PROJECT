import { createBrowserRouter } from "react-router";
import { RouteError } from "@/components/feedback/RouteError";
import { RequireAuth } from "@/features/auth";
import { RootLayout } from "@/layouts/RootLayout/RootLayout";

/**
 * Routes are code-split with `lazy` — every page module default-exports its component.
 * Protected pages: wrap with <RequireAuth> from "@/features/auth".
 */
export const router = createBrowserRouter([
  {
    path: "login",
    errorElement: <RouteError />,
    lazy: async () => ({
      Component: (await import("@/pages/login/LoginPage")).default,
    }),
  },
  {
    path: "admin",
    errorElement: <RouteError />,
    lazy: async () => {
      const AdminPage = (await import("@/pages/admin/AdminPage")).default;
      return {
        Component: function ProtectedAdminPage() {
          return (
            <RequireAuth role="ADMIN" showForbiddenView>
              <AdminPage />
            </RequireAuth>
          );
        },
      };
    },
  },
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import("@/pages/home/HomePage")).default,
        }),
      },
      {
        path: "collections",
        handle: {
          surface: "light",
          footer: "collections",
        },
        lazy: async () => ({
          Component: (await import("@/pages/collections/CollectionsPage")).default,
        }),
      },
      {
        path: "collections/incense-sticks",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/incense/IncensePage")).default,
        }),
      },
      {
        path: "collections/organic-havan-cups",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/havan/HavanPage")).default,
        }),
      },
      {
        path: "collections/charcoal-free-dhoop-cones",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/dhoop/DhoopPage")).default,
        }),
      },
      {
        path: "collections/attar-spray",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/attar/AttarPage")).default,
        }),
      },
      {
        path: "collections/body-perfume",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/perfume/PerfumePage")).default,
        }),
      },
      {
        path: "collections/combos",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/combos/CombosPage")).default,
        }),
      },
      {
        path: "collections/:slug",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/collections/DynamicCollectionPage")).default,
        }),
      },
      {
        path: "pages/999-combo-free-chandan-attar-spray",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/offers/OffersPage")).default,
        }),
      },
      {
        path: "search",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/search/SearchPage")).default,
        }),
      },
      {
        path: "products/:slug",
        handle: {
          surface: "parchment",
          footer: "storefront",
        },
        lazy: async () => ({
          Component: (await import("@/pages/product-detail/ProductDetailPage")).default,
        }),
      },
      {
        path: "*",
        lazy: async () => ({
          Component: (await import("@/pages/not-found/NotFoundPage")).default,
        }),
      },
    ],
  },
]);
