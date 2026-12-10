import styles from "./IncenseHero.module.css";

export function IncenseHero() {
  return (
    <div className={styles.hero}>
      <h1 className={styles.title}>
        <small className={styles.eyebrow}>Bambooless Incense Sticks</small>
        <span className={styles.lineMain}>Even my neighbour</span>{" "}
        <em className={styles.lineEm}>loves the smell</em>
      </h1>
    </div>
  );
}
