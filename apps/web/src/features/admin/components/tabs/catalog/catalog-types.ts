import type { AdminProductDetail, AdminProductStatus } from "@repo/shared";

export interface CategoryFormState {
  name: string;
  slug: string;
  hindiName: string;
  description: string;
  imageUrl: string;
  showInHeader: boolean;
  showOnHome: boolean;
  sortOrder: number;
  isActive: boolean;
}

export function createEmptyCategoryForm(sortOrder = 0): CategoryFormState {
  return {
    name: "",
    slug: "",
    hindiName: "",
    description: "",
    imageUrl: "",
    showInHeader: true,
    showOnHome: true,
    sortOrder,
    isActive: true,
  };
}

export interface VariantDraft {
  id?: string;
  sku: string;
  title: string;
  stickCount: string;
  weightGrams: string;
  price: number;
  compareAtPrice: string;
  stockCount: number;
  isDefault: boolean;
  isActive: boolean;
}

export interface NoteDraft {
  stage: string;
  title: string;
  description: string;
}

export interface IngredientDraft {
  name: string;
  role: string;
  origin: string;
  description: string;
}

export interface ProductFormState {
  name: string;
  slug: string;
  shortTitle: string;
  hindiName: string;
  subtitle: string;
  description: string;
  quote: string;
  scentGroup: string;
  badge: string;
  burnTime: string;
  stickLength: string;
  netWeight: string;
  cardBgColor: string;
  status: AdminProductStatus;
  isBestseller: boolean;
  showOnHome: boolean;
  sortOrder: number;
  primaryCategoryId: string;
  additionalCategoryIds: string[];
  primaryImage: string;
  cardImage: string;
  galleryImages: string[];
  highlightChips: string[];
  variants: VariantDraft[];
  notes: NoteDraft[];
  ingredients: IngredientDraft[];
  preservedTraitSpecs: Array<{
    kind: "TRAIT_METER";
    label: string;
    value: string | null;
    score: number | null;
    iconName: string | null;
    sortOrder: number;
  }>;
  craftNotes: Array<{ title: string; body: string; iconName?: string | null; sortOrder: number }>;
  usageSteps: Array<{ stepNumber: number; title: string; instruction: string }>;
}

export const DEFAULT_USAGE_STEPS = [
  {
    stepNumber: 1,
    title: "Light the tip",
    instruction: "Hold a flame to the incense tip until it glows evenly.",
  },
  {
    stepNumber: 2,
    title: "Fan out the flame",
    instruction: "Gently blow or wave out the open flame so a steady ember remains.",
  },
  {
    stepNumber: 3,
    title: "Rest in holder",
    instruction: "Place in an upright brass or ceramic incense stand away from drafts.",
  },
];

export const DEFAULT_CRAFT_NOTES = [
  {
    title: "100% Bamboo-Less Core",
    body: "Hand-rolled solely from aromatic woods, herbs, flowers, and jiggat bark gum.",
    sortOrder: 0,
  },
  {
    title: "Zero Synthetic Charcoal",
    body: "Clean burning ash with zero harsh soot or petroleum accelerators.",
    sortOrder: 1,
  },
];

export function createEmptyProductForm(
  sortOrder = 0,
  defaultCategoryId = "",
): ProductFormState {
  return {
    name: "",
    slug: "",
    shortTitle: "",
    hindiName: "",
    subtitle: "",
    description: "",
    quote: "",
    scentGroup: "",
    badge: "",
    burnTime: "40–45 mins per stick",
    stickLength: "19 cm (Bamboo-less)",
    netWeight: "120g (100 sticks)",
    cardBgColor: "#f7efe1",
    status: "ACTIVE",
    isBestseller: false,
    showOnHome: false,
    sortOrder,
    primaryCategoryId: defaultCategoryId,
    additionalCategoryIds: [],
    primaryImage: "",
    cardImage: "",
    galleryImages: [],
    highlightChips: ["Zero Charcoal", "Bamboo-Less"],
    variants: [
      {
        sku: "",
        title: "100 Sticks",
        stickCount: "100",
        weightGrams: "120",
        price: 599,
        compareAtPrice: "849",
        stockCount: 100,
        isDefault: true,
        isActive: true,
      },
    ],
    notes: [
      { stage: "Top Note", title: "", description: "" },
      { stage: "Heart Note", title: "", description: "" },
      { stage: "Base Note", title: "", description: "" },
    ],
    ingredients: [{ name: "", role: "Primary Scent", origin: "India", description: "" }],
    preservedTraitSpecs: [],
    craftNotes: DEFAULT_CRAFT_NOTES,
    usageSteps: DEFAULT_USAGE_STEPS,
  };
}

export function productDetailToFormState(d: AdminProductDetail): ProductFormState {
  const primary = d.media.find((m) => m.role === "PRIMARY")?.url ?? "";
  const card = d.media.find((m) => m.role === "CARD")?.url ?? "";
  const gallery = d.media.filter((m) => m.role === "GALLERY").map((m) => m.url);

  return {
    name: d.name,
    slug: d.slug,
    shortTitle: d.shortTitle ?? "",
    hindiName: d.hindiName ?? "",
    subtitle: d.subtitle ?? "",
    description: d.description,
    quote: d.quote ?? "",
    scentGroup: d.scentGroup ?? "",
    badge: d.badge ?? "",
    burnTime: d.burnTime ?? "",
    stickLength: d.stickLength ?? "",
    netWeight: d.netWeight ?? "",
    cardBgColor: d.cardBgColor ?? "",
    status: d.status,
    isBestseller: d.isBestseller,
    showOnHome: d.showOnHome,
    sortOrder: d.sortOrder,
    primaryCategoryId: d.primaryCategoryId,
    additionalCategoryIds: d.additionalCategoryIds.filter((id) => id !== d.primaryCategoryId),
    primaryImage: primary,
    cardImage: card,
    galleryImages: gallery,
    highlightChips: d.specs
      .filter((s) => s.kind === "HIGHLIGHT_CHIP")
      .map((s) => s.label),
    variants: d.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      title: v.title,
      stickCount: v.stickCount != null ? String(v.stickCount) : "",
      weightGrams: v.weightGrams != null ? String(v.weightGrams) : "",
      price: v.price,
      compareAtPrice: v.compareAtPrice != null ? String(v.compareAtPrice) : "",
      stockCount: v.stockCount,
      isDefault: v.isDefault,
      isActive: v.isActive,
    })),
    notes: d.notes.map((n) => ({
      stage: n.stage,
      title: n.title,
      description: n.description ?? "",
    })),
    ingredients: d.ingredients.map((i) => ({
      name: i.name,
      role: i.role,
      origin: i.origin ?? "",
      description: i.description ?? "",
    })),
    preservedTraitSpecs: d.specs
      .filter((s) => s.kind === "TRAIT_METER")
      .map((s) => ({
        kind: "TRAIT_METER" as const,
        label: s.label,
        value: s.value ?? null,
        score: s.score ?? null,
        iconName: s.iconName ?? null,
        sortOrder: s.sortOrder,
      })),
    craftNotes: d.craftNotes.length > 0 ? d.craftNotes : DEFAULT_CRAFT_NOTES,
    usageSteps: d.usageSteps.length > 0 ? d.usageSteps : DEFAULT_USAGE_STEPS,
  };
}
