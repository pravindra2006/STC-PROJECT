import { Seo } from "@/components/seo/Seo";
import { ApiStatus } from "@/features/health";
import styles from "./HomePage.module.css";

export default function HomePage() {
  return (
    <section className={styles.hero}>
      <Seo title="Home" description="STC" />
      <h1 className={styles.title}>STC</h1>
      <p className={styles.lead}>
        Project scaffold is running. Build features under src/features.
      </p>
      <div>
        <ApiStatus />
      </div>
    </section>
  );
}
