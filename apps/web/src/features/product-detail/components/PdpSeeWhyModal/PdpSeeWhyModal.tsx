import { useEffect } from "react";
import type { ProductDetailConfig } from "../../types";
import styles from "./PdpSeeWhyModal.module.css";

interface PdpSeeWhyModalProps {
  why: ProductDetailConfig["whyModal"];
  onClose: () => void;
  onUpsell: () => void;
}

export function PdpSeeWhyModal({ why, onClose, onUpsell }: PdpSeeWhyModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div className={styles.shade} onClick={onClose} aria-hidden="true" />
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-why-h"
      >
        <h3 id="pdp-why-h">
          <span>{why.title}</span>
          <button
            type="button"
            className={styles.closeX}
            aria-label="Close"
            onClick={onClose}
          >
            ×
          </button>
        </h3>

        <div className={styles.wc}>
          <p className={styles.wch}>{why.heading}</p>
          <p className={styles.wcl}>{why.subline}</p>
          <ul>
            {why.checks.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        <ul className={styles.whyl}>
          {why.bullets.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <div className={styles.gold}>
          <p>{why.upsellNote}</p>
          <button
            type="button"
            className={styles.cta}
            onClick={() => {
              onUpsell();
              onClose();
            }}
          >
            {why.upsellCtaLabel}
          </button>
        </div>
      </div>
    </>
  );
}
