import type { SgcFilterOption } from "../../types";
import styles from "./SgcFilterBar.module.css";

interface SgcFilterBarProps {
  filters: readonly SgcFilterOption[];
  activeFilter: string;
  onSelectFilter: (key: string) => void;
}

export function SgcFilterBar({
  filters,
  activeFilter,
  onSelectFilter,
}: SgcFilterBarProps) {
  return (
    <div className={styles.bar} role="group" aria-label="Filter">
      {filters.map((option) => {
        const pressed = activeFilter === option.key;
        return (
          <button
            key={option.key || "all"}
            type="button"
            className={styles.button}
            aria-pressed={pressed}
            onClick={(e) => {
              onSelectFilter(option.key);
              e.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" });
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
