import { Link } from "react-router";
import { Seo } from "@/components/seo/Seo";

export default function NotFoundPage() {
  return (
    <section style={{ textAlign: "center", paddingBlock: "var(--space-16)" }}>
      <Seo title="Page not found" />
      <h1>Page not found</h1>
      <p>
        <Link to="/">Go home</Link>
      </p>
    </section>
  );
}
