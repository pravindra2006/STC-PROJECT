import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";
import {
  AdminShellSkeleton,
  GenericPageSkeleton,
} from "@/components/ui/StateFeedback";
import { signOut } from "@/lib/auth-client";
import { useCurrentUser } from "./hooks/useCurrentUser";

/** Route guard. Wrap protected route elements: `<RequireAuth><Page /></RequireAuth>`. */
export function RequireAuth({
  children,
  role,
  showForbiddenView = false,
}: {
  children: ReactNode;
  role?: "ADMIN";
  showForbiddenView?: boolean;
}) {
  const { isAuthenticated, role: userRole, user, isPending } = useCurrentUser();
  const location = useLocation();

  if (isPending) {
    return role === "ADMIN" ? <AdminShellSkeleton /> : <GenericPageSkeleton />;
  }
  if (!isAuthenticated)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (role && userRole !== role) {
    if (!showForbiddenView) return <Navigate to="/" replace />;
    return (
      <div
        style={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: "2rem 1rem",
          background: "var(--surface-dark)",
          color: "var(--ink-light)",
        }}
      >
        <div
          style={{
            maxWidth: "460px",
            width: "100%",
            background: "var(--admin-surface)",
            color: "var(--admin-ink)",
            border: "1px solid var(--admin-gold)",
            borderRadius: "var(--radius-lg)",
            padding: "2rem",
            textAlign: "center",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <p
            style={{
              margin: "0 0 0.4rem",
              fontSize: "0.75rem",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--admin-accent)",
            }}
          >
            Restricted Area
          </p>
          <h1 style={{ margin: "0 0 0.6rem", fontSize: "1.6rem" }}>Admin Access Required</h1>
          <p style={{ margin: "0 0 1.4rem", color: "var(--admin-ink-muted)", fontSize: "0.92rem" }}>
            Signed in as <strong>{user?.email}</strong> ({userRole ?? "USER"}). You need an{" "}
            <strong>ADMIN</strong> account to manage STC content.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              to="/"
              style={{
                padding: "0.55rem 1.1rem",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--admin-border-strong)",
                background: "var(--admin-surface-soft)",
                color: "var(--admin-ink)",
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              Return to Website
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              style={{
                padding: "0.55rem 1.1rem",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--admin-accent-hover)",
                background: "var(--admin-cta-bg)",
                color: "var(--color-primary-contrast)",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }
  return children;
}
