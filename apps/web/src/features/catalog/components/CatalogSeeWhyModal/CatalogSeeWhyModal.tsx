import { formatInr } from "@repo/shared";
import { ModalDialog, ModalDialogClose } from "@/components/ui/ModalDialog";
import styles from "./CatalogSeeWhyModal.module.css";

export interface CatalogSeeWhyProduct {
  name: string;
}

export interface CatalogSeeWhyVariant {
  price: number;
  tooltipTitle: string;
  whySummary: string;
  freeNote?: string;
}

export interface CatalogSeeWhyModalProps<
  P extends CatalogSeeWhyProduct = CatalogSeeWhyProduct,
  V extends CatalogSeeWhyVariant = CatalogSeeWhyVariant,
> {
  product: P;
  variant: V;
  upsellLabel?: string;
  hideUpsellForNames?: readonly string[];
  onClose: () => void;
  onAddToCart: (product: P, variant: V) => void;
  onUpsellAction?: () => void;
}

export function CatalogSeeWhyModal<
  P extends CatalogSeeWhyProduct,
  V extends CatalogSeeWhyVariant,
>({
  product,
  variant,
  upsellLabel,
  hideUpsellForNames,
  onClose,
  onAddToCart,
  onUpsellAction,
}: CatalogSeeWhyModalProps<P, V>) {
  const priceFormatted = formatInr(variant.price);
  const hasStandNote = Boolean(
    variant.freeNote && /free|stand|pack/i.test(variant.freeNote),
  );
  const showStandIcon = Boolean(variant.freeNote && /stand/i.test(variant.freeNote));
  const showUpsell =
    Boolean(upsellLabel && onUpsellAction) &&
    !(hideUpsellForNames ?? []).includes(product.name);

  return (
    <ModalDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={`${product.name}, ${variant.tooltipTitle}: ${priceFormatted}`}
      variant="custom"
      overlayClassName={styles.backdrop}
      contentClassName={styles.overlay}
      cardClassName={styles.dialog}
    >
      <div className={styles.grab} aria-hidden="true" />
      <ModalDialogClose asChild>
        <button type="button" className={styles.closeBtn} aria-label="Close">
          ×
        </button>
      </ModalDialogClose>

      <div className={styles.header}>
        <h2 id="catalog-why-title">
          {product.name}, {variant.tooltipTitle}: {priceFormatted}
        </h2>
      </div>

      <section className={styles.body}>
        <p className={styles.lead}>{variant.whySummary}</p>

        {hasStandNote ? (
          <p className={styles.freeStandBanner}>
            {showStandIcon ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 20h16M7 20l2-6h6l2 6M12 10v4M12 7c.8-1 .8-2 0-3-.8 1-.8 2 0 3Z"
                />
              </svg>
            ) : null}
            <span>
              <b>{variant.freeNote}</b>
            </span>
          </p>
        ) : null}
      </section>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.addBtn}
          onClick={() => {
            onAddToCart(product, variant);
            onClose();
          }}
        >
          Add {product.name}, {priceFormatted}
        </button>
        {showUpsell ? (
          <button
            type="button"
            className={styles.upsellBtn}
            onClick={() => {
              onClose();
              onUpsellAction?.();
            }}
          >
            {upsellLabel}
          </button>
        ) : null}
      </div>
    </ModalDialog>
  );
}
