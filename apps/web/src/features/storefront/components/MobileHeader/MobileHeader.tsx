import clsx from "clsx";
import { useLocation } from "react-router";
import { useCurrentUser } from "@/features/auth";
import { useUiStore } from "@/stores/ui.store";
import { useStorefrontShell } from "../../api";
import {
  MobileCartIcon,
  MobileMenuIcon,
  MobileSearchIcon,
  UserIcon,
} from "../Icons";
import { StoreLink } from "../StoreLink";
import styles from "./MobileHeader.module.css";

type MobileHeaderProps = {
  sticky?: boolean;
};

export function MobileHeader({ sticky = true }: MobileHeaderProps) {
  const { pathname } = useLocation();
  const shellQuery = useStorefrontShell();
  const settings = shellQuery.data?.settings;
  const { isAuthenticated, user } = useCurrentUser();

  const cartItems = useUiStore((s) => s.cartItems);
  const cartPopTick = useUiStore((s) => s.cartPopTick);
  const openNav = useUiStore((s) => s.openNav);
  const openSearch = useUiStore((s) => s.openSearch);
  const openCart = useUiStore((s) => s.openCart);

  const count = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const isProfileRoute = pathname === "/profile" || pathname === "/account";

  return (
    <div
      className={styles.wrapper}
      style={sticky ? undefined : { position: "relative" }}
    >
      <div className={styles.bar}>
        <div className={styles.group}>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Open menu"
            onClick={openNav}
          >
            <MobileMenuIcon />
          </button>

          <StoreLink
            href="/products"
            className={styles.productsLink}
            aria-label="Browse all incense products"
          >
            Products
          </StoreLink>
        </div>

        <StoreLink
          href="/"
          className={styles.logo}
          aria-label={`${settings?.brandName ?? "STC"} home`}
        >
          <span className={styles.logoMark} aria-hidden="true" />
        </StoreLink>

        <div className={styles.group}>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Search"
            onClick={openSearch}
          >
            <MobileSearchIcon />
          </button>

          <StoreLink
            href="/profile"
            className={clsx(styles.iconBtn, isProfileRoute && styles.iconBtnActive)}
            aria-label={isAuthenticated ? `My profile (${user?.name ?? "Account"})` : "My profile"}
          >
            <UserIcon />
            {isAuthenticated ? <span className={styles.authDot} aria-hidden="true" /> : null}
          </StoreLink>

          <button
            type="button"
            key={cartPopTick}
            className={clsx(styles.iconBtn, cartPopTick > 0 && styles.bagPop)}
            aria-label={`Open shopping bag (${count} items)`}
            onClick={openCart}
          >
            <MobileCartIcon />
            {count > 0 ? <em className={styles.badge}>{count}</em> : null}
          </button>
        </div>
      </div>
    </div>
  );
}
