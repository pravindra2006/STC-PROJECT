import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Seo } from "@/components/seo";
import skStyles from "@/components/ui/StateFeedback/StoreSkeletons.module.css";
import { useCurrentUser } from "@/features/auth";
import { StoreLink, UserIcon } from "@/features/storefront";
import { signOut } from "@/lib/auth-client";
import { useUiStore } from "@/stores/ui.store";
import styles from "./ProfilePage.module.css";

function getInitials(name: string | undefined | null): string {
  const parts = (name ?? "S").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  const first = parts[0]?.[0] ?? "S";
  const second = parts.length > 1 ? (parts[1]?.[0] ?? "") : "";
  return `${first}${second}`.toUpperCase();
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, role, isPending } = useCurrentUser();
  const openCart = useUiStore((s) => s.openCart);
  const cartCount = useUiStore((s) =>
    s.cartItems.reduce((sum, item) => sum + item.qty, 0),
  );
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      void navigate("/", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className={styles.page}>
      <Seo
        title="My Profile — STC"
        description="Manage your STC account session, shopping bag, and store access."
        canonicalPath="/profile"
        noIndex
      />

      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>शुद्धं समर्पयामि · STC Account</p>
          <h1 className={styles.title}>
            {isAuthenticated ? `Namaste, ${user?.name ?? "Devotee"}` : "My Profile"}
          </h1>
        </header>

        {isPending ? (
          <div className={styles.skeletonCard} aria-busy="true" aria-label="Loading profile">
            <div className={styles.skRow}>
              <div
                className={skStyles.shimmer}
                style={{ width: 56, height: 56, borderRadius: "50%" }}
              />
              <div style={{ flex: 1, display: "grid", gap: 8 }}>
                <div className={skStyles.shimmer} style={{ width: "48%", height: 22 }} />
                <div className={skStyles.shimmer} style={{ width: "65%", height: 15 }} />
              </div>
            </div>
            <div className={skStyles.shimmer} style={{ width: "100%", height: 76, borderRadius: 10 }} />
          </div>
        ) : isAuthenticated && user ? (
          <section className={styles.card}>
            <div className={styles.profileHead}>
              <div className={styles.avatar} aria-hidden="true">
                {getInitials(user.name)}
              </div>
              <div className={styles.meta}>
                <div className={styles.nameRow}>
                  <h2 className={styles.name}>{user.name}</h2>
                  <span className={styles.roleBadge}>
                    {role === "ADMIN" ? "Admin" : "Member"}
                  </span>
                </div>
                <p className={styles.email}>{user.email}</p>
              </div>
            </div>

            <div className={styles.detailsGrid}>
              <div className={styles.detailBox}>
                <span className={styles.detailLabel}>Email Status</span>
                <span className={styles.detailValue}>
                  {user.emailVerified ? "Verified account" : "Signed in"}
                </span>
              </div>
              <div className={styles.detailBox}>
                <span className={styles.detailLabel}>Active Shopping Bag</span>
                <span className={styles.detailValue}>
                  {cartCount} {cartCount === 1 ? "pack" : "packs"} in bag
                </span>
              </div>
            </div>

            <div className={styles.actions}>
              <StoreLink href="/products" className={styles.primaryBtn}>
                Browse Incense Sticks
              </StoreLink>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={openCart}
              >
                Open Bag ({cartCount})
              </button>
              {role === "ADMIN" ? (
                <Link to="/admin" className={styles.secondaryBtn}>
                  Admin Panel →
                </Link>
              ) : null}
              <button
                type="button"
                className={styles.signOutBtn}
                disabled={signingOut}
                onClick={() => void handleSignOut()}
              >
                {signingOut ? "Signing out…" : "Sign Out"}
              </button>
            </div>
          </section>
        ) : (
          <section className={styles.card}>
            <div className={styles.signedOutBox}>
              <div className={styles.signedOutIcon} aria-hidden="true">
                <UserIcon />
              </div>
              <h2 className={styles.name}>Sign in to your STC profile</h2>
              <p className={styles.signedOutLead}>
                Access your account details, review submissions, and Admin workspace
                (for store operators).
              </p>
              <div className={styles.actions} style={{ justifyContent: "center" }}>
                <Link
                  to="/login"
                  state={{ from: "/profile" }}
                  className={styles.primaryBtn}
                >
                  Sign In / Create Account
                </Link>
                <StoreLink href="/products" className={styles.secondaryBtn}>
                  Browse Incense Sticks
                </StoreLink>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
