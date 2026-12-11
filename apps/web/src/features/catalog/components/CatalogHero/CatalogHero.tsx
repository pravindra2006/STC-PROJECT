import styles from "./CatalogHero.module.css";

export interface CatalogHeroProps {
  eyebrow: string;
  titleMain: string;
  titleEm?: string | null;
}

export function CatalogHero({ eyebrow, titleMain, titleEm }: CatalogHeroProps) {
  return (
    <div className={styles.hero}>
      <h1 className={styles.title}>
        <small className={styles.eyebrow}>{eyebrow}</small>
        <span className={styles.lineMain}>{titleMain}</span>
        {titleEm ? (
          <>
            {" "}
            <em className={styles.lineEm}>{titleEm}</em>
          </>
        ) : null}
      </h1>
    </div>
  );
}
