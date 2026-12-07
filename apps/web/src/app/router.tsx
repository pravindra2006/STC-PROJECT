import { createBrowserRouter } from "react-router";
import { RouteError } from "@/components/feedback/RouteError";
import { RootLayout } from "@/layouts/RootLayout/RootLayout";

/**
 * Routes are code-split with `lazy` — every page module default-exports its component.
 * Protected pages: wrap with <RequireAuth> from "@/features/auth".
 */
export const router = createBrowserRouter([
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
        path: "*",
        lazy: async () => ({
          Component: (await import("@/pages/not-found/NotFoundPage")).default,
        }),
      },
    ],
  },
]);
