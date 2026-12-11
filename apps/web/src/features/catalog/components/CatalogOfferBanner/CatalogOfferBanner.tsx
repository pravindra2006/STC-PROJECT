import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import styles from "./CatalogOfferBanner.module.css";

export interface CatalogOfferBannerConfig {
  title: string;
  description: string;
  price?: string;
  compareAtPrice?: string;
  unitPrice?: string;
  ctaLabel: string;
  href?: string;
}

export interface CatalogOfferBannerProps {
  banner: CatalogOfferBannerConfig;
  className?: string;
  onAction: () => void;
}

export function CatalogOfferBanner({
  banner,
  className,
  onAction,
}: CatalogOfferBannerProps) {
  const hasPrice = Boolean(banner.price);

  return (
    <div className={clsx(styles.banner, !hasPrice && styles.noPrice, className)}>
      <h3>{banner.title}</h3>
      <p>{banner.description}</p>
      {hasPrice ? (
        <div className={styles.priceBox}>
          {banner.compareAtPrice ? <s>{banner.compareAtPrice}</s> : null}
          <b>{banner.price}</b>
          {banner.unitPrice ? <em>{banner.unitPrice}</em> : null}
        </div>
      ) : null}
      {banner.href ? (
        <StoreLink href={banner.href} className={styles.cta}>
          {banner.ctaLabel}
        </StoreLink>
      ) : (
        <button type="button" className={styles.cta} onClick={onAction}>
          {banner.ctaLabel}
        </button>
      )}
    </div>
  );
}
