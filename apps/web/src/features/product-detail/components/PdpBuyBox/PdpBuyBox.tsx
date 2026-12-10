import type { RefObject } from "react";
import type { PdpPackOption, ProductDetailConfig } from "../../types";
import styles from "./PdpBuyBox.module.css";

interface PdpBuyBoxProps {
  product: ProductDetailConfig;
  selectedPack: PdpPackOption;
  buyBtnRef: RefObject<HTMLButtonElement | null>;
  onSelectPack: (packId: string) => void;
  onAddPackToCart: (pack: PdpPackOption) => void;
  onAddUpsellBundle: () => void;
  onOpenSeeWhy: () => void;
  onJumpToReviews: () => void;
}

function formatRelativeDay(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function SpecIcon({ icon }: { icon: "cup" | "clock" | "noCoal" | "stand" }) {
  if (icon === "cup") {
    return (
      <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 13h18l-2 11H9z" />
        <path d="M5 13h22" />
        <path d="M13 9c0-2 3-2 3-5M18 9c0-2 2-2 2-4" />
      </svg>
    );
  }
  if (icon === "clock") {
    return (
      <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="17" r="11" />
        <path d="M16 11v6l4 3M13 3h6" />
      </svg>
    );
  }
  if (icon === "noCoal") {
    return (
      <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="13" />
        <path d="M6.8 25.2L25.2 6.8" />
      </svg>
    );
  }
  return (
    <svg className={styles.icon} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M4 18h24c0 5-5 8-12 8S4 23 4 18z" />
      <path d="M16 18V4" />
      <path d="M14 5c0-2 2-3 2-3s2 1 2 3" />
    </svg>
  );
}

export function PdpBuyBox({
  product,
  selectedPack,
  buyBtnRef,
  onSelectPack,
  onAddPackToCart,
  onAddUpsellBundle,
  onOpenSeeWhy,
  onJumpToReviews,
}: PdpBuyBoxProps) {
  const savedAmount = Math.max(0, selectedPack.compareAtPrice - selectedPack.price);
  const savedPercent =
    selectedPack.compareAtPrice > 0
      ? Math.round((savedAmount / selectedPack.compareAtPrice) * 100)
      : 0;

  return (
    <div className={styles.pad}>
      <div className={styles.nm}>
        <h1>
          {product.name}
          <span className={styles.vh}> – {product.fullName}</span>
        </h1>
        <span className={styles.nmPrice}>
          ₹{selectedPack.price.toLocaleString("en-IN")}
        </span>
      </div>

      <p className={styles.hi} lang="hi">
        {product.hindiLine}
      </p>

      <a
        className={styles.rv}
        href="#reviews"
        onClick={(e) => {
          e.preventDefault();
          onJumpToReviews();
        }}
      >
        <span className={styles.st5} aria-hidden="true">
          ★★★★★
        </span>
        {product.rating} · {product.reviewCount} reviews
      </a>

      <nav className={styles.sz} aria-label="Choose your pack">
        {product.packs.map((pack) => {
          const pressed = pack.id === selectedPack.id;
          return (
            <button
              key={pack.id}
              type="button"
              aria-pressed={pressed}
              onClick={() => onSelectPack(pack.id)}
            >
              {pack.badge ? <span className={styles.tag}>{pack.badge}</span> : null}
              <img
                src={pack.image}
                alt=""
                width={120}
                height={150}
                loading="lazy"
                decoding="async"
              />
              {pack.label}
              <small>
                ₹{pack.price.toLocaleString("en-IN")}{" "}
                <s>₹{pack.compareAtPrice.toLocaleString("en-IN")}</s>
              </small>
              <em>
                {pack.unitText}/{pack.unitWord === "a cup" ? "cup" : "unit"}
              </em>
            </button>
          );
        })}
      </nav>

      <p className={styles.pr}>
        <strong>₹{selectedPack.price.toLocaleString("en-IN")}</strong>
        <s className={styles.was}>
          <span className={styles.vh}>Was </span>₹
          {selectedPack.compareAtPrice.toLocaleString("en-IN")}
        </s>
        {savedAmount > 0 ? (
          <span className={styles.off}>
            Save ₹{savedAmount} ({savedPercent}%)
          </span>
        ) : null}
        <i className={styles.brk} />
        <span className={styles.unitVal}>{selectedPack.unitText}</span>{" "}
        {selectedPack.unitWord}{" "}
        <button
          type="button"
          className={styles.why}
          aria-haspopup="dialog"
          onClick={onOpenSeeWhy}
        >
          See why
        </button>
      </p>

      <button
        ref={buyBtnRef}
        className={styles.cta}
        type="button"
        onClick={() => onAddPackToCart(selectedPack)}
      >
        Add to cart · ₹{selectedPack.price.toLocaleString("en-IN")}
      </button>

      <p className={styles.fee}>Pay online: free delivery · Cash on delivery: ₹50 extra</p>

      <a
        className={styles.wa}
        href={product.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20l1.2-3.6A8 8 0 1 1 8 19z" />
          <path d="M9 8.5c0 3.5 2.5 6.5 6.3 6.6l.9-1.5-1.8-.9-.9.8c-1-.4-2-1.4-2.4-2.4l.8-.9-.9-1.8-1.5.8" />
        </svg>
        Questions? WhatsApp us
      </a>

      <ul className={styles.ic4}>
        {product.specs4.map((spec) => (
          <li key={spec.label}>
            <SpecIcon icon={spec.icon} />
            <span>{spec.label}</span>
          </li>
        ))}
      </ul>

      <section className={styles.box} id="any3">
        <h2>{product.upsellBundle.heading}</h2>
        <div className={styles.bxi}>
          <img
            src={product.upsellBundle.image}
            alt={product.upsellBundle.imageAlt}
            width={600}
            height={745}
            loading="lazy"
            decoding="async"
          />
        </div>
        <p className={styles.sv}>{product.upsellBundle.description}</p>
        <button className={styles.btn2} type="button" onClick={onAddUpsellBundle}>
          {product.upsellBundle.ctaLabel}
        </button>
      </section>

      <section className={styles.dl} aria-label="Delivery dates">
        <ol>
          <li>
            <i>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 8l9-4 9 4v8l-9 4-9-4z" />
                <path d="M3 8l9 4 9-4M12 12v8" />
              </svg>
            </i>
            <b>Order today</b>
            <span>{formatRelativeDay(0)}</span>
          </li>
          <li>
            <i>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2.5 6.5h12v10h-12zM14.5 9.5h4l3 3.5v3.5h-7" />
                <circle cx="6.5" cy="17.5" r="1.8" />
                <circle cx="17.5" cy="17.5" r="1.8" />
              </svg>
            </i>
            <b>Dispatched</b>
            <span>within 24 hours</span>
          </li>
          <li>
            <i>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 11l9-7 9 7" />
                <path d="M5.5 9.5V20h13V9.5" />
                <path d="M10 20v-5h4v5" />
              </svg>
            </i>
            <b>Arrives</b>
            <span>{formatRelativeDay(3)} – {formatRelativeDay(4)}</span>
          </li>
        </ol>
        <p>Ships in 24 hours. Delivered in 3–4 days.</p>
      </section>
    </div>
  );
}
