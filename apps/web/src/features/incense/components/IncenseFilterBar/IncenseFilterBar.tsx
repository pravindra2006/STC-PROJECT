import { useRef } from "react";
import type { IncenseFilterKey, IncenseFilterOption } from "../../types";
import styles from "./IncenseFilterBar.module.css";

interface IncenseFilterBarProps {
  filters: readonly IncenseFilterOption[];
  activeFilter: IncenseFilterKey;
  onSelectFilter: (filter: IncenseFilterKey) => void;
}

export function IncenseFilterBar({
  filters,
  activeFilter,
  onSelectFilter,
}: IncenseFilterBarProps) {
  const barRef = useRef<HTMLDivElement>(null);

  if (filters.length === 0) return null;

  return (
    <div ref={barRef} className={styles.bar} role="group" aria-label="Filter">
      {filters.map((option) => {
        const isSelected = activeFilter === option.key;
        return (
          <button
            key={option.label}
            type="button"
            className={styles.button}
            aria-pressed={isSelected}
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
