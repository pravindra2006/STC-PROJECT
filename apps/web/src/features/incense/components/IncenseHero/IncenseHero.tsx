import styles from "./IncenseHero.module.css";

interface IncenseHeroProps {
  eyebrow?: string;
  titleMain?: string;
  titleEm?: string;
}

export function IncenseHero({
  eyebrow = "Bambooless Incense Sticks",
  titleMain = "Even my neighbour",
  titleEm = "loves the smell",
}: IncenseHeroProps) {
  return (
    <div className={styles.hero}>
      <h1 className={styles.title}>
        <small className={styles.eyebrow}>{eyebrow}</small>
        <span className={styles.lineMain}>{titleMain}</span>{" "}
        {titleEm ? <em className={styles.lineEm}>{titleEm}</em> : null}
      </h1>
    </div>
  );
}
