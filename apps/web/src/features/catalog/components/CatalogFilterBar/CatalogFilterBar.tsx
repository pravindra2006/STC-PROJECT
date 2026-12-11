import styles from "./CatalogFilterBar.module.css";

export interface CatalogFilterOption<K extends string = string> {
  key: K;
  label: string;
}

export interface CatalogFilterBarProps<K extends string = string> {
  filters: readonly CatalogFilterOption<K>[];
  activeFilter: K;
  onSelectFilter: (key: K) => void;
}

export function CatalogFilterBar<K extends string = string>({
  filters,
  activeFilter,
  onSelectFilter,
}: CatalogFilterBarProps<K>) {
  if (filters.length === 0) return null;

  return (
    <div className={styles.bar} role="group" aria-label="Filter">
      {filters.map((option) => {
        const pressed = activeFilter === option.key;
        return (
          <button
            key={option.key || option.label}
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
