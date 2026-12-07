import { isRouteErrorResponse, Link, useRouteError } from "react-router";
import { Seo } from "@/components/seo/Seo";
import styles from "./feedback.module.css";

/** Route-level error boundary (React Router `errorElement`). */
export function RouteError() {
  const error = useRouteError();
  const title = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : "Something went wrong";

  if (!isRouteErrorResponse(error)) console.error(error);

  return (
    <div className={styles.center}>
      <Seo title="Error" />
      <h1>{title}</h1>
      <p className={styles.muted}>Please try again, or head back home.</p>
      <Link to="/">Go home</Link>
    </div>
  );
}
