import { useRef } from "react";
import { INCENSE_FILTERS } from "../../data/incense";
import type { IncenseFilterKey } from "../../types";
import styles from "./IncenseFilterBar.module.css";

interface IncenseFilterBarProps {
  activeFilter: IncenseFilterKey;
  onSelectFilter: (filter: IncenseFilterKey) => void;
}

export function IncenseFilterBar({
  activeFilter,
  onSelectFilter,
}: IncenseFilterBarProps) {
  const barRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={barRef} className={styles.bar} role="group" aria-label="Filter">
      {INCENSE_FILTERS.map((option) => {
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
