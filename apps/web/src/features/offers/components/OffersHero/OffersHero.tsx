import type { IncenseProduct } from "@/features/incense";
import { StoreLink } from "@/features/storefront";
import { OFFER_BOX_CONFIG } from "../../data/offers";
import styles from "./OffersHero.module.css";

interface OffersHeroProps {
  picks: readonly IncenseProduct[];
}

function getHeroHeadline(picks: readonly IncenseProduct[]): string {
  const count = picks.length;
  const remaining = OFFER_BOX_CONFIG.requiredSlots - count;
  if (count === 0) return "Pick any\n3 scents";
  if (remaining <= 0) return "Your 3 scents\nare ready";
  if (count === 1) {
    const first = picks[0];
    const lead =
      first && first.name.length < 9 ? `${first.name} is in.` : "1 scent is in.";
    return `${lead}\nPick ${remaining} more`;
  }
  if (remaining === 1) return "Almost done.\nPick 1 more";
  return `${count} scents are in.\nPick ${remaining} more`;
}

export function OffersHero({ picks }: OffersHeroProps) {
  return (
    <div className={styles.hero}>
      <div className={styles.inner}>
        <StoreLink className={styles.backLink} href="/collections/incense-sticks">
          ‹ All incense
        </StoreLink>

        <img
          className={styles.heroImg}
          src={OFFER_BOX_CONFIG.heroImage}
          alt={OFFER_BOX_CONFIG.heroImageAlt}
          width={416}
          height={200}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />

        <div className={styles.titleGroup}>
          <h1 className={styles.title}>
            <span>{getHeroHeadline(picks)}</span>
            <em>The attar is free</em>
          </h1>
          <p className={styles.price}>
            <b>₹{OFFER_BOX_CONFIG.price.toLocaleString("en-IN")}</b>
            <span>
              300 sticks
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
