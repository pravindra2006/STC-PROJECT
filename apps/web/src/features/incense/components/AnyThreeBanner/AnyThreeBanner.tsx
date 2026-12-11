import clsx from "clsx";
import type { IncenseBannerConfig } from "../../types";
import styles from "./AnyThreeBanner.module.css";

interface AnyThreeBannerProps {
  className?: string;
  banner: IncenseBannerConfig;
  onChooseBox: () => void;
}

export function AnyThreeBanner({ className, banner, onChooseBox }: AnyThreeBannerProps) {
  return (
    <div className={clsx(styles.banner, className)}>
      {banner.imageUrl ? (
        <div className={styles.media}>
          <img
            src={banner.imageUrl}
            alt={banner.imageAlt}
            loading="lazy"
            decoding="async"
            width={548}
            height={720}
          />
        </div>
      ) : null}
      <div className={styles.content}>
        <h3>{banner.headline}</h3>
        <em>{banner.emphasis}</em>
        <p className={styles.desc}>{banner.description}</p>
        <p className={styles.priceLine}>
          <b>{banner.priceText}</b>
          {banner.unitSummary}
        </p>
        <button type="button" className={styles.cta} onClick={onChooseBox}>
          {banner.ctaLabel}
        </button>
      </div>
    </div>
  );
}
