import type { IncenseProduct } from "@/features/incense";
import { StoreLink } from "@/features/storefront";
import styles from "./OffersHero.module.css";

export interface OffersHeroConfig {
  requiredSlots: number;
  price: number;
  heroImage: string;
  heroImageAlt: string;
  backLinkLabel: string;
  backLinkHref: string;
  unitSummaryText: string;
  desktopGiftHighlight: string;
}

interface OffersHeroProps {
  picks: readonly IncenseProduct[];
  config: OffersHeroConfig;
}

function getHeroHeadline(
  picks: readonly IncenseProduct[],
  requiredSlots: number,
): string {
  const count = picks.length;
  const remaining = requiredSlots - count;
  if (count === 0) return `Pick any\n${requiredSlots} scents`;
  if (remaining <= 0) return `Your ${requiredSlots} scents\nare ready`;
  if (count === 1) {
    const first = picks[0];
    const lead =
      first && first.name.length < 9 ? `${first.name} is in.` : "1 scent is in.";
    return `${lead}\nPick ${remaining} more`;
  }
  if (remaining === 1) return "Almost done.\nPick 1 more";
  return `${count} scents are in.\nPick ${remaining} more`;
}

export function OffersHero({ picks, config }: OffersHeroProps) {
  return (
    <div className={styles.hero}>
      <div className={styles.inner}>
        <StoreLink className={styles.backLink} href={config.backLinkHref}>
          ‹ {config.backLinkLabel}
        </StoreLink>

        <img
          className={styles.heroImg}
          src={config.heroImage}
          alt={config.heroImageAlt}
          width={416}
          height={200}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />

        <div className={styles.titleGroup}>
          <h1 className={styles.title}>
            <span>{getHeroHeadline(picks, config.requiredSlots)}</span>
            <em>The attar is free</em>
          </h1>
          <p className={styles.price}>
            <b>₹{config.price.toLocaleString("en-IN")}</b>
            <span>
              {config.unitSummaryText}
              <br /> and 2 free stands
            </span>
          </p>
        </div>

        <div className={styles.hangingTag} aria-hidden="true">
          <svg width="80" height="86">
            <path
              d="M1 1C12 -1 34 4 47 21"
              fill="none"
              stroke="#f3d9a6"
              strokeWidth="1.3"
            />
            <path
              d="M36 14H58L72 27Q74 29 74 32V79Q74 83 70 83H24Q20 83 20 79V32Q20 29 22 27Z"
              transform="translate(5 0)"
              fill="#fff8e8"
            />
            <circle cx="52" cy="21" r="2.4" fill="#9a6212" />
          </svg>
          <p>
            <b>Free</b>attar
            <br />
            100 ml
          </p>
        </div>

        <p className={styles.desktopGift}>
          <b>Free</b>
          <span>100 ml Chandan attar spray</span>
          and 2 ceramic stands
        </p>
      </div>
    </div>
  );
}
