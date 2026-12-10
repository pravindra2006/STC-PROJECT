import clsx from "clsx";
import styles from "./AnyThreeBanner.module.css";

interface AnyThreeBannerProps {
  className?: string;
  onChooseBox: () => void;
}

export function AnyThreeBanner({ className, onChooseBox }: AnyThreeBannerProps) {
  return (
    <div className={clsx(styles.banner, className)}>
      <div className={styles.media}>
        <img
          src="/assets/incense/sgc-pk-hand.webp"
          alt="Hand holding the Chandan attar spray"
          loading="lazy"
          decoding="async"
          width={548}
          height={720}
        />
      </div>
      <div className={styles.content}>
        <h3>Pick any 3 scents.</h3>
        <em>The attar is free</em>
        <p className={styles.desc}>100 ml Chandan attar spray</p>
        <p className={styles.priceLine}>
          <b>₹1,099</b>300 sticks and 2 free stands
        </p>
        <button type="button" className={styles.cta} onClick={onChooseBox}>
          Choose my 3
        </button>
      </div>
    </div>
  );
}
