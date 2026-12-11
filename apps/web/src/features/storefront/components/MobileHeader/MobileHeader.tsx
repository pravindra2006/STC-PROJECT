import clsx from "clsx";
import type { MouseEvent } from "react";
import { Link, useLocation } from "react-router";
import { useUiStore } from "@/stores/ui.store";
import { useStorefrontShell } from "../../api";
import {
  MobileCartIcon,
  MobileMenuIcon,
  MobileSearchIcon,
  MobileTruckIcon,
} from "../Icons";
import styles from "./MobileHeader.module.css";

export function MobileHeader() {
  const openNav = useUiStore((s) => s.openNav);
  const openSearch = useUiStore((s) => s.openSearch);
  const openCart = useUiStore((s) => s.openCart);
  const cartItems = useUiStore((s) => s.cartItems);
  const { pathname } = useLocation();
  const { data: shell } = useStorefrontShell();
  const trackUrl = shell?.settings.whatsappTrackUrl ?? null;

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className={styles.wrapper}>
      <header className={styles.bar}>
        <span className={styles.group}>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Menu"
            onClick={openNav}
          >
            <MobileMenuIcon />
          </button>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Search"
            onClick={openSearch}
          >
            <MobileSearchIcon />
          </button>
        </span>

        <Link
          to="/"
          aria-label="Sadhna.co home"
          className={styles.logo}
          onClick={handleLogoClick}
        >
          <div className={styles.logoMasks} aria-hidden="true">
            <i className={clsx(styles.logoLayer, styles.logoTop)} />
            <i className={clsx(styles.logoLayer, styles.logoLeft)} />
            <i className={clsx(styles.logoLayer, styles.logoRight)} />
          </div>
          <em className={styles.reg}>®</em>
        </Link>

        <span className={styles.group}>
          {trackUrl ? (
            <a
              href={trackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.iconBtn}
              aria-label="Track order"
            >
              <MobileTruckIcon />
            </a>
          ) : null}
          <button
            type="button"
            className={styles.iconBtn}
            aria-label={totalItems > 0 ? `Cart, ${totalItems} items` : "Cart"}
            onClick={openCart}
          >
            <MobileCartIcon />
            {totalItems > 0 ? <em className={styles.badge}>{totalItems}</em> : null}
          </button>
        </span>
      </header>
    </div>
  );
}
