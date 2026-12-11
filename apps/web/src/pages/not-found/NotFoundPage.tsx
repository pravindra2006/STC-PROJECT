import { Link } from "react-router";
import { Seo } from "@/components/seo/Seo";

export default function NotFoundPage() {
  return (
    <section
      className="container"
      style={{
        textAlign: "center",
        paddingBlock: "var(--space-16)",
        color: "var(--ink-light)",
      }}
    >
      <Seo title="Page not found" noIndex />
      <h1
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 400,
          fontSize: "clamp(32px, 4vw, 48px)",
          marginBottom: "16px",
        }}
      >
        Page not found
      </h1>
      <p>
        <Link
          to="/"
          style={{
            color: "var(--accent-gold-soft)",
            textUnderlineOffset: "4px",
          }}
        >
          Return to STC
        </Link>
      </p>
    </section>
  );
}
