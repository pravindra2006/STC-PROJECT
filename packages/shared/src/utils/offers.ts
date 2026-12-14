export const OFFER_CONDITION_TYPES = ["PRODUCT_COUNT", "CART_TOTAL"] as const;
export type OfferConditionType = (typeof OFFER_CONDITION_TYPES)[number];

export const OFFER_DISCOUNT_TYPES = ["PERCENTAGE", "FIXED_AMOUNT"] as const;
export type OfferDiscountType = (typeof OFFER_DISCOUNT_TYPES)[number];

export interface CartOfferRule {
  id: string;
  title: string;
  subtitle?: string | null;
  badgeText?: string | null;
  conditionType: OfferConditionType;
  minProductCount?: number | null;
  minCartAmount?: number | null;
  discountType: OfferDiscountType;
  discountValue: number;
  maxDiscountAmount?: number | null;
  priority: number;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface CartOfferLineItem {
  price: number;
  quantity: number;
}

export interface EvaluatedCartOffer {
  offer: CartOfferRule;
  discountAmount: number;
  rewardLabel: string;
}

export interface CartOfferSuggestion {
  offer: CartOfferRule;
  headline: string;
  rewardLabel: string;
  progress: number;
  remainingCount: number | null;
  remainingAmount: number | null;
}

export interface CartOfferEvaluation {
  subtotal: number;
  totalCount: number;
  discountAmount: number;
  finalTotal: number;
  appliedOffer: EvaluatedCartOffer | null;
  suggestions: CartOfferSuggestion[];
}

export function formatOfferRewardLabel(rule: Pick<CartOfferRule, "discountType" | "discountValue">): string {
  if (rule.discountType === "PERCENTAGE") {
    return `${rule.discountValue}% off`;
  }
  return `₹${rule.discountValue.toLocaleString("en-IN")} off`;
}

export function calculateOfferDiscountAmount(rule: CartOfferRule, subtotal: number): number {
  if (subtotal <= 0 || rule.discountValue <= 0) return 0;

  if (rule.discountType === "PERCENTAGE") {
    const raw = Math.round((subtotal * rule.discountValue) / 100);
    const capped =
      rule.maxDiscountAmount != null && rule.maxDiscountAmount > 0
        ? Math.min(raw, rule.maxDiscountAmount)
        : raw;
    return Math.max(0, Math.min(capped, subtotal));
  }

  return Math.max(0, Math.min(Math.round(rule.discountValue), subtotal));
}

function isWithinOfferWindow(rule: CartOfferRule, nowMs: number): boolean {
  if (rule.startsAt) {
    const startMs = Date.parse(rule.startsAt);
    if (!Number.isNaN(startMs) && nowMs < startMs) return false;
  }
  if (rule.endsAt) {
    const endMs = Date.parse(rule.endsAt);
    if (!Number.isNaN(endMs) && nowMs > endMs) return false;
  }
  return true;
}

function meetsOfferCondition(rule: CartOfferRule, totalCount: number, subtotal: number): boolean {
  if (rule.conditionType === "PRODUCT_COUNT") {
    const threshold = Math.max(1, rule.minProductCount ?? 1);
    return totalCount >= threshold;
  }
  const threshold = Math.max(1, rule.minCartAmount ?? 1);
  return subtotal >= threshold;
}

/**
 * Deterministically evaluates all active cart offers against current cart items:
 * 1) Auto-applies the single best matching offer (highest rupee discount).
 * 2) Generates progress/upsell suggestions for unmet offers (e.g. "Add 1 more pack for 15% off").
 */
export function evaluateCartOffers(
  items: readonly CartOfferLineItem[],
  offers: readonly CartOfferRule[],
  nowMs: number = Date.now(),
): CartOfferEvaluation {
  let totalCount = 0;
  let subtotal = 0;
  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    const unit = Math.max(0, Math.round(item.price));
    totalCount += qty;
    subtotal += qty * unit;
  }

  const eligibleRules = offers.filter((offer) => isWithinOfferWindow(offer, nowMs));

  const qualified: EvaluatedCartOffer[] = [];
  for (const offer of eligibleRules) {
    if (!meetsOfferCondition(offer, totalCount, subtotal)) continue;
    const discountAmount = calculateOfferDiscountAmount(offer, subtotal);
    if (discountAmount <= 0) continue;
    qualified.push({
      offer,
      discountAmount,
      rewardLabel: formatOfferRewardLabel(offer),
    });
  }

  qualified.sort((a, b) => {
    if (b.discountAmount !== a.discountAmount) {
      return b.discountAmount - a.discountAmount;
    }
    if (a.offer.priority !== b.offer.priority) {
      return a.offer.priority - b.offer.priority;
    }
    return a.offer.id.localeCompare(b.offer.id);
  });

  const appliedOffer = qualified[0] ?? null;
  const discountAmount = appliedOffer ? appliedOffer.discountAmount : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const suggestions: CartOfferSuggestion[] = [];
  for (const offer of eligibleRules) {
    if (meetsOfferCondition(offer, totalCount, subtotal)) continue;
    const rewardLabel = formatOfferRewardLabel(offer);

    if (offer.conditionType === "PRODUCT_COUNT") {
      const target = Math.max(1, offer.minProductCount ?? 1);
      const remainingCount = Math.max(1, target - totalCount);
      const progress = Math.max(0, Math.min(1, totalCount / target));
      suggestions.push({
        offer,
        headline:
          totalCount === 0
            ? `Pick any ${target} incense packs for ${rewardLabel}`
            : `Add ${remainingCount} more ${remainingCount === 1 ? "pack" : "packs"} for ${rewardLabel}`,
        rewardLabel,
        progress,
        remainingCount,
        remainingAmount: null,
      });
    } else {
      const target = Math.max(1, offer.minCartAmount ?? 1);
      const remainingAmount = Math.max(1, target - subtotal);
      // Skip flat offers that give less discount than what's already applied unless unmet amount is meaningful
      const hypotheticalDiscount = calculateOfferDiscountAmount(offer, target);
      if (appliedOffer && hypotheticalDiscount <= discountAmount) continue;
      const progress = Math.max(0, Math.min(1, subtotal / target));
      suggestions.push({
        offer,
        headline:
          subtotal === 0
            ? `Save ${rewardLabel} on carts ₹${target.toLocaleString("en-IN")}+`
            : `Add ₹${remainingAmount.toLocaleString("en-IN")} more for ${rewardLabel}`,
        rewardLabel,
        progress,
        remainingCount: null,
        remainingAmount,
      });
    }
  }

  suggestions.sort((a, b) => {
    if (b.progress !== a.progress) return b.progress - a.progress;
    if (a.offer.priority !== b.offer.priority) return a.offer.priority - b.offer.priority;
    return a.offer.id.localeCompare(b.offer.id);
  });

  return {
    subtotal,
    totalCount,
    discountAmount,
    finalTotal,
    appliedOffer,
    suggestions,
  };
}
