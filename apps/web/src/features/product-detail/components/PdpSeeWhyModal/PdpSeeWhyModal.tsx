import { formatInr, type StorefrontTrustFact } from "@repo/shared";
import { ModalDialog, ModalDialogClose } from "@/components/ui/ModalDialog";
import styles from "./PdpSeeWhyModal.module.css";

interface PdpSeeWhyModalProps {
  open: boolean;
  productName: string;
  variantTitle: string;
  price: number;
  policies: StorefrontTrustFact[];
  onClose: () => void;
  onAddSelected: () => void;
}

export function PdpSeeWhyModal({
  open,
  productName,
  variantTitle,
  price,
  policies,
  onClose,
  onAddSelected,
}: PdpSeeWhyModalProps) {
  if (!open) return null;

  return (
    <ModalDialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      title="Why STC Bamboo-Less Incense"
      variant="custom"
      overlayClassName={styles.shade}
      contentClassName={styles.sheet}
    >
      <ModalDialogClose asChild>
        <button type="button" className={styles.closeX} aria-label="Close">
          ×
        </button>
      </ModalDialogClose>

      <div className={styles.wc}>
        <p className={styles.wch}>
          {productName} · {variantTitle} ({formatInr(price)})
        </p>
        <p className={styles.wcl}>
          Hand-rolled in small batches using sacred woods, temple blossoms, and jiggat bark gum.
        </p>

        <ul className={styles.whyl}>
          {policies.map((policy) => (
            <li key={policy.id}>
              <strong>{policy.title}:</strong> {policy.subtitle}
            </li>
          ))}
        </ul>

        <div className={styles.gold}>
          <button
            type="button"
            className={styles.cta}
            onClick={() => {
              onAddSelected();
              onClose();
            }}
          >
            Add {variantTitle} to Bag · {formatInr(price)}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
