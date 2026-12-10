import styles from "./DailyPoojaComparison.module.css";

export function DailyPoojaComparison() {
  return (
    <section className={styles.section} aria-labelledby="daily-pooja-heading">
      <h2 id="daily-pooja-heading">One stick for daily pooja</h2>
      <div className={styles.box}>
        <span>
          <b>₹5.99</b>100 sticks
          <br />
          100 days
        </span>
        <span>
          <b>₹3.66</b>Box of 300
          <br />
          300 days
        </span>
      </div>
    </section>
  );
}
