import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { Seo } from "@/components/seo/Seo";
import { useCurrentUser } from "@/features/auth";
import { signOut } from "@/lib/auth-client";
import styles from "./AdminLayout.module.css";

function getInitials(name: string | undefined | null): string {
  const parts = (name ?? "Admin").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  const first = parts[0]?.[0] ?? "A";
  const second = parts.length > 1 ? (parts[1]?.[0] ?? "") : "";
  return `${first}${second}`.toUpperCase();
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user } = useCurrentUser();
  const navigate = useNavigate();
  const displayName = user?.name ?? "STC Admin";
  const displayEmail = user?.email ?? "";
  const initials = getInitials(displayName);

  const handleSignOut = async () => {
    await signOut();
    void navigate("/login", { replace: true });
  };

  return (
    <div className={styles.shell}>
      <Seo
        title="Admin Control Panel"
        description="Storefront catalog and CMS control panel for STC."
        noIndex
      />

      <header className={styles.topbar}>
        <div className={styles.brand}>
          <div className={styles.brandTitle}>
            STC<span className={styles.brandAccent}>ADMIN</span>
          </div>
          <span className={styles.badgePill}>Control Panel</span>
        </div>

        <div className={styles.userNav}>
          <div className={styles.userInfo}>
            <div className={styles.avatar} aria-hidden="true">
              {initials}
            </div>
            <div>
              <div className={styles.userName}>{displayName}</div>
              {displayEmail ? (
                <div className={styles.userEmail}>{displayEmail}</div>
              ) : null}
            </div>
          </div>

          <div className={styles.actions}>
            <Link to="/" className={styles.chromeBtn}>
              &larr; Storefront
            </Link>
            <button
              type="button"
              className={styles.chromeBtn}
              onClick={() => void handleSignOut()}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main id="MainContent" className={styles.workspace}>
        {children}
      </main>
    </div>
  );
}
