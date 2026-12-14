import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { Seo } from "@/components/seo/Seo";
import styles from "./feedback.module.css";

/** Route-level error boundary (React Router `errorElement`). */
export function RouteError() {
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  const title = isNotFound ? "Page not found" : "Something went wrong";

  return (
    <div className={styles.center}>
      <Seo title={title} noIndex />
      <h1>{title}</h1>
      <p className={styles.muted}>
        {isNotFound
          ? "That page doesn't exist or may have moved."
          : "Please try again, or head back to the home page."}
      </p>
      <Link to="/">Go home</Link>
    </div>
  );
}
