import type {
  BUTTON_ACTION_TYPES,
  BUTTON_VARIANTS,
  CATEGORY_LAYOUT_TYPES,
  FAQ_SCOPES,
  MARQUEE_PLACEMENTS,
  NAV_COLUMN_KINDS,
  NAV_LOCATIONS,
  OFFER_TYPES,
  OPTION_DISPLAY_KINDS,
  OPTION_GROUP_PLACEMENTS,
  PAGE_SECTION_TYPES,
  PRODUCT_SPEC_KINDS,
  REVIEW_PLACEMENTS,
  SECTION_ITEM_TYPES,
  TRUST_FACT_PLACEMENTS,
} from "@repo/shared";

export interface HumanEnumMeta {
  label: string;
  description: string;
  whereItShows?: string;
}

export const OPTION_DISPLAY_KIND_META: Record<
  (typeof OPTION_DISPLAY_KINDS)[number],
  HumanEnumMeta
> = {
  TILE: {
    label: "Visual Photo Tile",
    description: "Image + colored background + short subtitle card.",
    whereItShows: "Scent Finder cards on the homepage & category discovery grids",
  },
  PILL: {
    label: "Rounded Filter Pill",
    description: "Compact rounded button with a label and optional subtitle.",
    whereItShows: "Category filter strips & collection option bars",
  },
  CHIP: {
    label: "Small Attribute Chip",
    description: "Minimal inline tag badge on cards or compact drawers.",
    whereItShows: "Mobile drawers, quick highlights & compact product specs",
  },
  FILTER_TAB: {
    label: "Underline Category Tab",
    description: "Horizontal tab bar with an optional 'All' reset choice.",
    whereItShows: "Top filter bar on category pages (Incense, Attar, Havan)",
  },
};

export const OPTION_PLACEMENT_META: Record<
  (typeof OPTION_GROUP_PLACEMENTS)[number],
  HumanEnumMeta
> = {
  FILTER_BAR: {
    label: "Top Filter Strip",
    description: "Interactive tabs/pills shown right above the product grid.",
    whereItShows: "Category pages & All Products filter bar",
  },
  FINDER: {
    label: "Guided Scent Finder",
    description: "Visual picker cards helping shoppers narrow down by mood or ritual.",
    whereItShows: "Discovery blocks on category & landing pages",
  },
  PERSONA_DISCOVERY: {
    label: "Persona / Lifestyle Cards",
    description: "Editorial cards matching fragrances to personality or daily moments.",
    whereItShows: "Perfume Discovery layout pages",
  },
  EDITORIAL_TAB: {
    label: "Story / Editorial Tabs",
    description: "Tabbed storytelling sections explaining notes or traditions.",
    whereItShows: "Editorial category storytelling sections",
  },
  CARD_SPEC: {
    label: "Product Card Badges",
    description: "Shown inside each product card as attribute tags or highlights.",
    whereItShows: "Product cards & quick compare rows",
  },
};

export const CATEGORY_LAYOUT_META: Record<
  (typeof CATEGORY_LAYOUT_TYPES)[number],
  HumanEnumMeta
> = {
  STANDARD_GRID: {
    label: "Classic Catalog Grid",
    description: "Hero banner, filter pills and a clean grid of product cards.",
    whereItShows: "Most categories (Havan Cups, Dhoop, Pooja Kits)",
  },
  INCENSE_BOX: {
    label: "Incense + Build-a-Box Split",
    description: "Filter bar + Any-3 Box Builder tray + sticky compare summary.",
    whereItShows: "Scented Incense Sticks collection page",
  },
  PERFUME_DISCOVERY: {
    label: "Perfume Discovery Experience",
    description: "Persona finder, scent family tabs, trait meters & craft comparisons.",
    whereItShows: "Fine Perfumes & Attar discovery pages",
  },
};

export const OFFER_TYPE_META: Record<(typeof OFFER_TYPES)[number], HumanEnumMeta> = {
  BUILD_A_BOX: {
    label: "Build-a-Box (Pick N Items)",
    description:
      "Customers pick e.g. 3 packs for a fixed bundle price with a live tray & free gifts.",
    whereItShows: "Offer Tray, Cart Drawer upsell & Box Builder section",
  },
  TIERED_BUNDLE: {
    label: "Tiered Gift / Quantity Deal",
    description: "Buy more to unlock progressive discounts or extra bonus packs.",
    whereItShows: "Product & Offer landing sections",
  },
  FIXED_COMBO: {
    label: "Curated Fixed Combo",
    description: "Pre-paired bundle sold at one combo price (no mixing required).",
    whereItShows: "Featured gift combos & house offer banner",
  },
  FREE_GIFT_WITH_ORDER: {
    label: "Free Gift With Purchase",
    description: "Automatically rewards customers when they hit the qualifying items.",
    whereItShows: "Cart gift progress bar & offer split banners",
  },
};

export const PAGE_SECTION_TYPE_META: Record<
  (typeof PAGE_SECTION_TYPES)[number],
  HumanEnumMeta
> = {
  HERO_CAROUSEL: {
    label: "Hero Banner Slider",
    description: "Full-width rotating slides managed in the Hero Slider Banners tab.",
    whereItShows: "Top of Homepage",
  },
  SCENT_RIBBON: {
    label: "Scrolling Scent Ribbon",
    description: "Moving marquee strip highlighting fragrances, moods or quick links.",
    whereItShows: "Directly below the Hero Banner",
  },
  CATEGORY_GRID: {
    label: "Category Showcase Grid",
    description: "Cards linking to each sacred fragrance category.",
    whereItShows: "Homepage categories overview",
  },
  OFFER_SPLIT: {
    label: "Featured Box Offer Split",
    description: "Two-column House Offer callout with photography, pricing & CTA.",
    whereItShows: "Homepage House Offer band",
  },
  PRODUCT_GRID: {
    label: "Product Shelf / Grid",
    description: "Curated row or grid of featured products.",
    whereItShows: "Homepage Bestsellers & Collection pages",
  },
  SCENT_PLACES: {
    label: "Sacred Moments / Scent Places",
    description: "Where to light incense cards (morning puja, study, meditation).",
    whereItShows: "Homepage ritual spaces grid",
  },
  FEATURE_SPLIT: {
    label: "Story Split With Artwork",
    description: "Editorial heading, description, buttons & large side image.",
    whereItShows: "Brand story or seasonal feature spotlight",
  },
  PERFUME_SHOWCASE: {
    label: "Fine Perfume Spotlight",
    description: "Highlight row tailored for Itra / Spray Perfume launches.",
    whereItShows: "Homepage & Perfumes landing",
  },
  CRAFT_PILLARS: {
    label: "Purity & Craft Pillars",
    description: "4-card purity promise (Bambooless, Zero Charcoal, Sun-dried, IFRA).",
    whereItShows: "Homepage & About craftsmanship block",
  },
  TESTIMONIALS: {
    label: "Customer Voices & Quotes",
    description: "Rotating customer review cards with star ratings.",
    whereItShows: "Homepage social proof band",
  },
  GIFTING_SHOWCASE: {
    label: "Festive & Corporate Gifting",
    description: "Gift hampers, brass holders & bulk inquiry callout.",
    whereItShows: "Homepage & Gifting showcase",
  },
  COMPARISON: {
    label: "Purity Comparison Table",
    description: "Side-by-side comparison of Sadhna crafts vs ordinary charcoal incense.",
    whereItShows: "Product comparison section",
  },
  VALUE_BREAKDOWN: {
    label: "Bundle Value Breakdown",
    description: "Itemized MRP vs Offer Savings comparison rows.",
    whereItShows: "Offer & Cart value section",
  },
  TRUST_BADGES: {
    label: "Storewide Trust Badges",
    description: "Dispatch, prepaid shipping & pure craft reassurance strip.",
    whereItShows: "Footer & checkout trust strip",
  },
  CART_EMPTY: {
    label: "Empty Cart Suggestions",
    description: "Copy & starter links shown when a shopper's cart is empty.",
    whereItShows: "Cart Drawer empty state",
  },
  CART_CROSS_SELL: {
    label: "Cart Drawer Add-On Shelf",
    description: "Small impulse add-ons offered right inside the Cart Drawer.",
    whereItShows: "Slide-out Cart Drawer",
  },
  CUSTOM: {
    label: "Custom Flexible Section",
    description: "General section with free-form copy, stats, buttons & linked items.",
    whereItShows: "Custom CMS landing blocks",
  },
};

export const SECTION_ITEM_TYPE_META: Record<
  (typeof SECTION_ITEM_TYPES)[number],
  HumanEnumMeta
> = {
  PRODUCT: {
    label: "Featured Product",
    description:
      "Links an existing product with optional custom title or photo override.",
  },
  VARIANT: {
    label: "Specific Pack / Size",
    description: "Highlights one pack size (SKU) directly.",
  },
  CATEGORY: {
    label: "Category Card",
    description: "Points shoppers to a storefront category page.",
  },
  COLLECTION: {
    label: "Curated Collection Card",
    description: "Links to a themed collection directory page.",
  },
  PLACE_CARD: {
    label: "Sacred Moment Card",
    description: "A ritual spot or occasion card (e.g. 'Home Mandir', 'Desk Focus').",
  },
  GIFT_ITEM: {
    label: "Free Gift / Bonus Highlight",
    description: "Displays a complimentary gift included in a bundle or cart goal.",
  },
  FEATURED_HIGHLIGHT: {
    label: "Custom Editorial Card",
    description: "Standalone card with your own title, subtitle, image and link.",
  },
};

export const BUTTON_VARIANT_META: Record<
  (typeof BUTTON_VARIANTS)[number],
  HumanEnumMeta
> = {
  PRIMARY: { label: "Solid Gold / Dark Fill", description: "Main call-to-action button" },
  SECONDARY: { label: "Warm Cream Accent", description: "Secondary filled button" },
  OUTLINE: {
    label: "Thin Border Outline",
    description: "Transparent button with border",
  },
  GHOST: {
    label: "Soft Subtle Fill",
    description: "Low-emphasis soft background button",
  },
  LINK: {
    label: "Text Link + Arrow",
    description: "Clean underlined or arrow text link",
  },
};

export const BUTTON_ACTION_META: Record<
  (typeof BUTTON_ACTION_TYPES)[number],
  HumanEnumMeta
> = {
  NAVIGATE: { label: "Open Page or URL", description: "Goes to the typed Link URL" },
  OPEN_BOX_BUILDER: {
    label: "Scroll to Box Builder",
    description: "Jumps shopper straight to the Any-3 Box Builder",
  },
  ADD_TO_CART: {
    label: "Add Pack Directly to Cart",
    description: "Adds the chosen product/variant ID immediately",
  },
  OPEN_CART: { label: "Open Cart Drawer", description: "Slides open the shopping bag" },
  WHATSAPP: {
    label: "Open WhatsApp Chat",
    description: "Launches WhatsApp concierge support",
  },
  SCROLL_TO: {
    label: "Scroll to Section ID",
    description: "Smooth-scrolls to a page anchor like #offers",
  },
};

export const NAV_LOCATION_META: Record<(typeof NAV_LOCATIONS)[number], HumanEnumMeta> = {
  HEADER: {
    label: "Desktop Top Navigation Bar",
    description: "Top menu links & dropdown mega-menu panels shown on desktop headers.",
    whereItShows: "Top header bar & hover mega-menus",
  },
  MOBILE_DRAWER: {
    label: "Mobile Menu Drawer",
    description: "Slide-out phone navigation with quick tiles, scent chips & links.",
    whereItShows: "Hamburger drawer on mobile screens",
  },
  FOOTER_STOREFRONT: {
    label: "Footer Left (Shop & Brand)",
    description: "Primary Shop / Customer Care link columns in the website footer.",
    whereItShows: "Website footer across main storefront",
  },
  FOOTER_COLLECTIONS: {
    label: "Footer Right (Collections)",
    description: "Collection & discovery links shown on category/collections footers.",
    whereItShows: "Footer & Collections directory footer",
  },
};

export const NAV_COLUMN_KIND_META: Record<
  (typeof NAV_COLUMN_KINDS)[number],
  HumanEnumMeta
> = {
  BIG_LINK: {
    label: "Highlighted Heading Links",
    description: "Larger bold destination links inside a menu panel.",
  },
  LINK_COLUMN: {
    label: "Standard Link List",
    description: "Clean vertical stack of links under a column heading.",
  },
  MOBILE_SCENT_STRIP: {
    label: "Mobile Scent Photo Strip",
    description: "Horizontal scrollable photo strip in the phone menu drawer.",
  },
  MOBILE_POOJA_CHIPS: {
    label: "Mobile Ritual Chips",
    description: "Compact wrap of quick festival & puja links in mobile drawer.",
  },
};

export const MARQUEE_PLACEMENT_META: Record<
  (typeof MARQUEE_PLACEMENTS)[number],
  HumanEnumMeta
> = {
  LANDING_RIBBON: {
    label: "Homepage Scent Ribbon",
    description: "Continuous scrolling strip directly under the homepage hero.",
    whereItShows: "Homepage top marquee bar",
  },
  COLLECTION_MARQUEE: {
    label: "Collections Directory Marquee",
    description: "Highlighted fragrance & craft notes ticker on collection pages.",
    whereItShows: "Collections header strip",
  },
  COLLECTIONS_FOOTER: {
    label: "Bottom Storefront Ticker",
    description: "Calm brand mantra ticker just above the footer.",
    whereItShows: "Pre-footer band on storefront pages",
  },
};

export const TRUST_FACT_PLACEMENT_META: Record<
  (typeof TRUST_FACT_PLACEMENTS)[number],
  HumanEnumMeta
> = {
  CRAFT_PILLAR: {
    label: "Homepage Purity Pillar Cards",
    description: "Large 4-card grid highlighting Zero Charcoal, Bambooless & IFRA Craft.",
    whereItShows: "Homepage Craftsmanship section",
  },
  FOOTER: {
    label: "Website Footer Trust Row",
    description: "Concise delivery & purity promises right inside the footer.",
    whereItShows: "Global Storefront Footer",
  },
  CART_BADGE: {
    label: "Cart Drawer Reassurance Badges",
    description: "Short trust icons displayed beneath the cart checkout button.",
    whereItShows: "Slide-out Cart Drawer",
  },
  PDP_CHIP: {
    label: "Product Page Highlight Chips",
    description: "Compact reassurance pills shown beside a product's Add to Cart box.",
    whereItShows: "Every Product Detail Page",
  },
  SEE_WHY_POLICY: {
    label: "'See Why It's Priced Fairly' Policies",
    description: "Transparency promises shown inside the Craft & Value modal drawer.",
    whereItShows: "Product 'See Why' Drawer",
  },
  PERFUME_FACT: {
    label: "Perfume Story Fact Row",
    description: "Concentration, oil ageing & IFRA purity specs for fine perfumes.",
    whereItShows: "Perfumes Discovery Page",
  },
  PERFUME_TRUST_CHIP: {
    label: "Perfume Safety Chips",
    description: "Compact skin-safe & alcohol-free badges for perfumes & attars.",
    whereItShows: "Perfume Discovery Page",
  },
  MOBILE_QUALITY: {
    label: "Mobile Menu Quality Badges",
    description: "Short trust highlights shown at the bottom of the mobile drawer.",
    whereItShows: "Mobile Navigation Drawer",
  },
};

export const REVIEW_PLACEMENT_META: Record<
  (typeof REVIEW_PLACEMENTS)[number],
  HumanEnumMeta
> = {
  LANDING_VOICES: {
    label: "Homepage Customer Voices",
    description: "Featured quote cards with shopper initial & star rating on Homepage.",
  },
  PRODUCT_REVIEWS: {
    label: "Product Page Reviews",
    description: "Shown in the verified reviews drawer & section of the linked product.",
  },
  CATEGORY_REVIEWS: {
    label: "Category Review Shelf",
    description: "Reviews shown across category landing pages (e.g. Incense).",
  },
  UGC_GALLERY: {
    label: "Customer Photo Gallery (UGC)",
    description: "Customer-uploaded photos displayed in the visual review gallery.",
  },
  WHY_PRICE: {
    label: "'Why This Value' Drawer Quotes",
    description: "Customer quotes backing fair pricing inside the See Why drawer.",
  },
  WHY_FAMILY: {
    label: "'Fragrance Family' Highlights",
    description: "Reviews showcasing scent family longevity inside discovery drawers.",
  },
  BUYER_HIGHLIGHT: {
    label: "Featured Buyer Spotlight",
    description: "Priority quote surfaced near Add to Cart / Offer conversion points.",
  },
};

export const FAQ_SCOPE_META: Record<(typeof FAQ_SCOPES)[number], HumanEnumMeta> = {
  GLOBAL: {
    label: "Storewide / Shipping & Care",
    description: "Shown across general Help sections & global FAQs.",
  },
  LANDING: {
    label: "Homepage FAQs",
    description: "Questions displayed on the main landing page accordion.",
  },
  PRODUCT: {
    label: "Product-Specific FAQ",
    description: "Linked to one product's accordion.",
  },
  CATEGORY: {
    label: "Category-Specific FAQ",
    description: "Shown on a chosen category page (e.g. Havan Cups or Perfumes).",
  },
  OFFER: {
    label: "Bundle / Box Offer FAQ",
    description: "Explains offer eligibility, free gifts, or bundle rules.",
  },
};

export const PRODUCT_SPEC_KIND_META: Record<
  (typeof PRODUCT_SPEC_KINDS)[number],
  HumanEnumMeta
> = {
  HIGHLIGHT_ICON: {
    label: "Icon + Spec Strip",
    description: "Clean icon paired with key burn time / stick count spec.",
  },
  TRAIT_METER: {
    label: "Scent Strength / Intensity Bar",
    description: "0-100 visual meter (e.g. Throw: 80%, Sweetness: 45%).",
  },
  DETAIL_ROW: {
    label: "Plain Specification Row",
    description: "Simple Label : Value row inside product details.",
  },
};
