import clsx from "clsx";
import { StoreLink } from "@/features/storefront";
import type { CollectionItem } from "../../types";
import { CollectionArrowIcon } from "../CollectionArrowIcon";
import styles from "./CollectionCard.module.css";

interface CollectionCardProps {
  item: CollectionItem;
  eager?: boolean;
  previewMode?: boolean;
}

export function CollectionCard({
  item,
  eager = false,
  previewMode = false,
}: CollectionCardProps) {
  const hasImage = item.image !== null;

  return (
    <div className={styles.cardWrapper}>
      <div
        className={clsx(
          styles.card,
          hasImage ? styles.cardMediaCard : styles.cardTextCard,
        )}
      >
        {hasImage ? (
          <div className={styles.cardInner}>
            <div className={styles.cardMedia}>
              <div className={styles.media}>
                <img
                  src={item.image ?? ""}
                  alt={item.alt ?? item.title}
                  width={item.width ?? 960}
                  height={item.height ?? 1200}
                  loading={eager ? "eager" : "lazy"}
                  decoding="async"
                  sizes="(min-width: 1600px) 369px, (min-width: 990px) calc((100vw - 100px) / 4), calc(50vw - 17px)"
                />
              </div>
            </div>
          </div>
        ) : null}

        <div
          className={clsx(styles.cardContent, !hasImage && styles.cardContentTextOnly)}
        >
          <div className={styles.cardInformation}>
            <h3 className={styles.heading}>
              <StoreLink
                href={item.href}
                className={styles.link}
                onClick={previewMode ? (e) => e.preventDefault() : undefined}
              >
                {item.title}
                <span className={styles.iconWrap}>
                  <CollectionArrowIcon className={styles.arrowIcon} />
                </span>
              </StoreLink>
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}
