import clsx from "clsx";
import { toUserMessage } from "@/lib/api";
import { useHealth } from "../api";
import styles from "./ApiStatus.module.css";

export function ApiStatus() {
  const { data, error, isPending } = useHealth();

  const [tone, label] = isPending
    ? [undefined, "Checking API…"]
    : error
      ? [styles.down, `API unreachable — ${toUserMessage(error)}`]
      : data.status === "ok"
        ? [styles.ok, `API ok · db ${data.checks.database} · cache ${data.checks.cache}`]
        : [styles.degraded, `API degraded · db ${data.checks.database}`];

  return (
    <span className={styles.status} role="status">
      <span className={clsx(styles.dot, tone)} aria-hidden />
      {label}
    </span>
  );
}
