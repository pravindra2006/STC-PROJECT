import type { StorefrontSeeWhyConfig } from "@repo/shared";
import { ModalDialog, ModalDialogClose } from "@/components/ui/ModalDialog";
import { StoreLink } from "@/features/storefront";
import styles from "./PdpSeeWhyModal.module.css";

type PdpSeeWhyModalProps = {
  open: boolean;
  onClose: () => void;
  config: StorefrontSeeWhyConfig | null;
  onUpsellAction?: () => void;
};

export function PdpSeeWhyModal({
  open,
  onClose,
  config,
  onUpsellAction,
}: PdpSeeWhyModalProps) {
  if (!open || !config) return null;

  return (
    <ModalDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      title={config.heading}
      variant="custom"
      overlayClassName={styles.shade}
      contentClassName={styles.sheet}
    >
      <h3 id="pdp-see-why-title">
        <span>{config.heading}</span>
        <ModalDialogClose asChild>
          <button
            type="button"
            className={styles.closeX}
            aria-label="Close modal"
          >
            ×
          </button>
        </ModalDialogClose>
      </h3>

        <div className={styles.wc}>
          <p className={styles.wch}>{config.title}</p>
          {config.subline && <p className={styles.wcl}>{config.subline}</p>}
          {config.checks.length > 0 && (
            <ul>
              {config.checks.map((chk) => (
                <li key={chk}>{chk}</li>
              ))}
            </ul>
          )}
        </div>

        {config.bullets.length > 0 && (
          <ul className={styles.whyl}>
            {config.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}

        {(config.upsellNote || config.upsellCtaLabel) && (
          <div className={styles.gold}>
            {config.upsellNote && <p>{config.upsellNote}</p>}
            {config.upsellCtaLabel &&
              (onUpsellAction ? (
                <button
                  type="button"
                  className={styles.cta}
                  onClick={() => {
                    onUpsellAction();
                    onClose();
                  }}
                >
                  {config.upsellCtaLabel}
                </button>
              ) : config.upsellHref ? (
                <StoreLink
                  href={config.upsellHref}
                  className={styles.cta}
                  onClick={onClose}
                >
                  {config.upsellCtaLabel}
                </StoreLink>
              ) : null)}
          </div>
        )}
    </ModalDialog>
  );
}
