import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { LoadingFallback } from "@/components/feedback/LoadingFallback";
import { useCurrentUser } from "./hooks/useCurrentUser";

/** Route guard. Wrap protected route elements: `<RequireAuth><Page /></RequireAuth>`. */
export function RequireAuth({ children, role }: { children: ReactNode; role?: "ADMIN" }) {
  const { isAuthenticated, role: userRole, isPending } = useCurrentUser();
  const location = useLocation();

  if (isPending) return <LoadingFallback />;
  if (!isAuthenticated)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && userRole !== role) return <Navigate to="/" replace />;
  return children;
}
