import type { SgcHeroConfig } from "../../types";
import styles from "./SgcHero.module.css";

interface SgcHeroProps {
  hero: SgcHeroConfig;
}

export function SgcHero({ hero }: SgcHeroProps) {
  return (
    <div className={styles.hero}>
      <h1 className={styles.title}>
        <small className={styles.eyebrow}>{hero.eyebrow}</small>
        <span className={styles.lineMain}>{hero.lineMain}</span>{" "}
        <em className={styles.lineEm}>{hero.lineEm}</em>
      </h1>
    </div>
  );
}
