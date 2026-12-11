import clsx from "clsx";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { findStoreIconOption, STORE_ICON_OPTIONS, StoreIcon } from "@/components/icons";
import { ChevronDownIcon } from "../AdminIcons";
import styles from "./AdminShared.module.css";

interface AdminIconPickerProps {
  label?: string;
  value: string;
  onChange: (nextKey: string) => void;
  placeholder?: string;
  hint?: string;
  fullWidth?: boolean;
}

export function AdminIconPicker({
  label,
  value,
  onChange,
  placeholder = "Choose an icon…",
  hint,
  fullWidth = false,
}: AdminIconPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filterText, setFilterText] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchId = useId();

  const selectedOption = useMemo(() => findStoreIconOption(value), [value]);

  const filteredOptions = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return STORE_ICON_OPTIONS;
    return STORE_ICON_OPTIONS.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.category.toLowerCase().includes(q) ||
        opt.description.toLowerCase().includes(q) ||
        opt.key.toLowerCase().includes(q),
    );
  }, [filterText]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={clsx(styles.field, fullWidth && styles.fullSpan)}>
      {label ? <span className={styles.fieldLabel}>{label}</span> : null}

      <div className={styles.iconPickerWrap}>
        <button
          type="button"
          className={clsx(
            styles.iconPickerTrigger,
            isOpen && styles.iconPickerTriggerOpen,
          )}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          onClick={() => {
            setIsOpen((prev) => !prev);
            setFilterText("");
          }}
        >
          <span className={styles.iconPickerPreview}>
            {value.trim() ? (
              <span className={styles.iconPickerGlyph}>
                <StoreIcon name={value} size={18} />
              </span>
            ) : (
              <span className={styles.iconPickerEmptyDot} aria-hidden="true">
                —
              </span>
            )}
            <span className={styles.iconPickerLabelText}>
              {selectedOption
                ? selectedOption.label
                : value.trim()
                  ? `Custom (${value})`
                  : placeholder}
            </span>
          </span>
          <ChevronDownIcon size={14} />
        </button>

        {isOpen ? (
          <div
            className={styles.iconPickerPopover}
            role="dialog"
            aria-label="Select Icon"
          >
            <div className={styles.iconPickerSearchRow}>
              <label htmlFor={searchId} className={styles.srOnly}>
                Filter icons
              </label>
              <input
                id={searchId}
                type="search"
                className={styles.input}
                placeholder="Search icons (e.g. flame, shipping, leaf)…"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                autoFocus
              />
              {value.trim() ? (
                <button
                  type="button"
                  className={styles.btnSecondary}
                  onClick={() => {
                    onChange("");
                    setIsOpen(false);
                  }}
                >
                  Clear
                </button>
              ) : null}
            </div>

            <div
              className={styles.iconPickerGrid}
              role="listbox"
              aria-label="Available icons"
            >
              <button
                type="button"
                role="option"
                aria-selected={!value.trim()}
                className={clsx(
                  styles.iconOptionBtn,
                  !value.trim() && styles.iconOptionBtnActive,
                )}
                onClick={() => {
                  onChange("");
                  setIsOpen(false);
                }}
              >
                <span className={styles.iconOptionGlyph}>—</span>
                <span className={styles.iconOptionMeta}>
                  <strong>No Icon</strong>
                  <span>Hide icon on storefront</span>
                </span>
              </button>

              {filteredOptions.map((opt) => {
                const isSelected = value.trim().toLowerCase() === opt.key.toLowerCase();
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={clsx(
                      styles.iconOptionBtn,
                      isSelected && styles.iconOptionBtnActive,
                    )}
                    onClick={() => {
                      onChange(opt.key);
                      setIsOpen(false);
                    }}
                    title={opt.description}
                  >
                    <span className={styles.iconOptionGlyph}>
                      <StoreIcon name={opt.key} size={20} />
                    </span>
                    <span className={styles.iconOptionMeta}>
                      <strong>{opt.label}</strong>
                      <span>{opt.description}</span>
                    </span>
                  </button>
                );
              })}

              {filteredOptions.length === 0 ? (
                <p
                  className={styles.fieldHint}
                  style={{ gridColumn: "1 / -1", padding: "0.5rem" }}
                >
                  No matching icons found for &ldquo;{filterText}&rdquo;.
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {hint ? <span className={styles.fieldHint}>{hint}</span> : null}
    </div>
  );
}
