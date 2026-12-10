import type {
  AnnouncementSlide,
  DesktopNavLink,
  MegaMenuPanelData,
  MobileCategoryTile,
  MobileSubMenuData,
} from "../types";

export const WHATSAPP_URL =
  "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji";
export const WHATSAPP_TRACK_URL =
  "https://api.whatsapp.com/send?phone=+919205809634&text=Namaste%20ji%2C%20please%20track%20my%20order.%20Order%20number%3A%20";
export const ANY_THREE_OFFER_URL = "/pages/999-combo-free-chandan-attar-spray";
export const SUPPORT_EMAIL = "mailto:support@sadhna.co";
export const ACCOUNT_URL = "https://sadhna.co/account";

export const ANNOUNCEMENT_SLIDES: AnnouncementSlide[] = [
  { id: "a1", text: "शुद्धं समर्पयामि — I offer only what is pure." },
  {
    id: "a2",
    text: "Not your regular incense. Made the way it was made for centuries.",
  },
  { id: "a3", text: "Light it, and invite prosperity home." },
];

export const DESKTOP_NAV_LINKS: DesktopNavLink[] = [
  {
    key: "incense",
    label: "Incense",
    href: "/collections/incense-sticks",
  },
  {
    key: "havan",
    label: "Havan cups",
    href: "/collections/organic-havan-cups",
  },
  {
    key: "dhoop",
    label: "Dhoop cones",
    href: "/collections/charcoal-free-dhoop-cones",
  },
  {
    key: "attar",
    label: "Attar spray",
    href: "/collections/attar-spray",
  },
  {
    key: "perfume",
    label: "Perfume",
    href: "/collections/body-perfume",
  },
  {
    key: "gifts",
    label: "Gifts & combos",
    href: "/collections/combos",
  },
  {
    key: "offers",
    label: "Offers",
    href: ANY_THREE_OFFER_URL,
  },
];

export const MEGA_MENU_PANELS: Record<DesktopNavLink["key"], MegaMenuPanelData> = {
  incense: {
    key: "incense",
    eyebrow: "Shop incense",
    bigLinks: [
      { label: "Chandan", href: "https://sadhna.co/products/sandalwood-refill-pack" },
      { label: "Mogra", href: "https://sadhna.co/products/jasmine-refill-pack" },
      { label: "Nagchampa", href: "https://sadhna.co/products/nagchampa-refill-pack" },
      {
        label: "Kesar Chandan",
        href: "https://sadhna.co/products/kesar-chandan-refill-pack",
      },
      { label: "Gulaab", href: "https://sadhna.co/products/rose-refill-pack" },
    ],
    allLink: {
      label: "All 12 scents",
      href: "/collections/incense-sticks",
    },
    columns: [
      {
        heading: "More scents",
        links: [
          { label: "Devi", href: "https://sadhna.co/products/devi-refill-pack" },
          { label: "Bhairav", href: "https://sadhna.co/products/bhairav-refill-pack" },
          { label: "Kapoor", href: "https://sadhna.co/products/camphor-refill-pack" },
          { label: "Havan", href: "https://sadhna.co/products/havan-refill-pack" },
          { label: "Oudh", href: "https://sadhna.co/products/oudh-refill-pack" },
          { label: "Kasturi", href: "https://sadhna.co/products/kasturi-refill-pack" },
          {
            label: "Tulsi",
            href: "https://sadhna.co/products/tulsi-bambooless-incense-sticks-refill-pack",
          },
        ],
      },
      {
        heading: "Packs and sets",
        links: [
          {
            label: "Chandan, 40 sticks",
            href: "https://sadhna.co/products/godly-sandalwood",
          },
          {
            label: "Bestseller Combo, 300 sticks",
            href: "https://sadhna.co/products/bestseller-combo-refill-pack-pack-of-300",
          },
          {
            label: "All 11 scents",
            href: "https://sadhna.co/products/all-fragrance-incense-sticks-combo",
          },
          {
            label: "Ananta, our rarest stick",
            href: "https://sadhna.co/products/ananta-an-incense-experience",
          },
          {
            label: "Trial pack combo",
            href: "https://sadhna.co/products/trial-pack-combo",
          },
        ],
      },
    ],
    featured: [
      {
        title: "Chandan",
        meta: "★ 4.7 · 1,629 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/sandalwood-refill-pack",
        image: "/assets/menu/sgc-z-sandalwood.webp",
        aspectRatio: "1/1",
      },
      {
        title: "Mogra",
        meta: "★ 4.7 · 551 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/jasmine-refill-pack",
        image: "/assets/menu/sgc-z-jasmine.webp",
        aspectRatio: "1/1",
      },
    ],
  },
  havan: {
    key: "havan",
    eyebrow: "Shop havan cups",
    bigLinks: [
      {
        label: "Chandan havan cups",
        href: "https://sadhna.co/products/sandalwood-havan-cup",
      },
      { label: "Guggal havan cups", href: "/products/guggal-havan-cup" },
      { label: "Lobaan havan cups", href: "https://sadhna.co/products/loban-havan-cup" },
      {
        label: "All 3 havan cups",
        href: "https://sadhna.co/products/havan-cup-combo-pack",
      },
    ],
    allLink: {
      label: "All havan cups",
      href: "/collections/organic-havan-cups",
    },
    columns: [
      {
        heading: "Packs",
        links: [
          {
            label: "30-day pack, 30 cups",
            href: "https://sadhna.co/products/3-in-1-havan-cups-combo-30-cups-chandan-lobaan-guggal",
          },
          {
            label: "All 3 for ₹1,299",
            href: "https://sadhna.co/products/havan-cup-combo-pack",
          },
        ],
      },
    ],
    featured: [
      {
        title: "Chandan havan cups",
        meta: "★ 4.8 · 475 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/sandalwood-havan-cup",
        image: "/assets/menu/sgc-x-hv-chandan-1.webp",
        aspectRatio: "1/1",
      },
      {
        title: "Guggal havan cups",
        meta: "★ 4.8 · 337 reviews",
        price: "₹599",
        href: "/products/guggal-havan-cup",
        image: "/assets/menu/sgc-x-hv-guggal-1.webp",
        aspectRatio: "1/1",
      },
    ],
  },
  dhoop: {
    key: "dhoop",
    eyebrow: "Shop dhoop cones",
    bigLinks: [
      {
        label: "Chandan",
        href: "https://sadhna.co/products/godly-sandalwood-dhoop-chandan",
      },
      {
        label: "Guggal",
        href: "https://sadhna.co/products/classic-guggal-dhoop-agarbatti",
      },
      { label: "Nagchampa", href: "https://sadhna.co/products/divine-nagchampa-dhoop" },
      {
        label: "Mogra",
        href: "https://sadhna.co/products/zen-jasmine-dhoop-cones-mogra-dhoop",
      },
      {
        label: "Gulaab",
        href: "https://sadhna.co/products/rose-dhoop-gulaab-dhoop-cones",
      },
      {
        label: "Lavender",
        href: "https://sadhna.co/products/forest-lavender-dhoop-agarbatti",
      },
    ],
    allLink: {
      label: "All 6 dhoop scents",
      href: "/collections/charcoal-free-dhoop-cones",
    },
    columns: [
      {
        heading: "Sets",
        links: [
          {
            label: "All 6 scents for ₹1,299",
            href: "https://sadhna.co/products/combo-pack-charcoal-free-dhoop-cones",
          },
        ],
      },
    ],
    featured: [
      {
        title: "Chandan dhoop cones",
        meta: "★ 4.8 · 263 reviews",
        price: "₹399",
        href: "https://sadhna.co/products/godly-sandalwood-dhoop-chandan",
        image: "/assets/menu/sgc-x-dh-chandan-1.webp",
        aspectRatio: "4/5",
      },
      {
        title: "Nagchampa dhoop cones",
        meta: "★ 4.8 · 224 reviews",
        price: "₹399",
        href: "https://sadhna.co/products/divine-nagchampa-dhoop",
        image: "/assets/menu/sgc-x-dh-nagchampa-1.webp",
        aspectRatio: "4/5",
      },
    ],
  },
  attar: {
    key: "attar",
    eyebrow: "Shop attar spray",
    bigLinks: [
      { label: "Chandan", href: "https://sadhna.co/products/chandan-attar-spray" },
      { label: "Gulaab", href: "https://sadhna.co/products/rose-attar-spray" },
      { label: "Mogra", href: "https://sadhna.co/products/jasmine-pooja-attar-spray" },
      { label: "Kasturi", href: "https://sadhna.co/products/kasturi-attar" },
      { label: "Kewda", href: "https://sadhna.co/products/kewda-attar-spray" },
      {
        label: "Rajnigandha",
        href: "https://sadhna.co/products/rajnigandha-attar-spray",
      },
    ],
    allLink: {
      label: "All 6 sprays",
      href: "/collections/attar-spray",
    },
    columns: [
      {
        heading: "Sets",
        links: [
          {
            label: "All 6 for ₹1,599",
            href: "https://sadhna.co/products/all-attar-spray-pack",
          },
          {
            label: "4 pooja sprays",
            href: "https://sadhna.co/products/attar-spray-combo-pack-400-ml",
          },
        ],
      },
    ],
    featured: [
      {
        title: "Chandan attar spray",
        meta: "★ 4.8 · 253 reviews",
        price: "₹499",
        href: "https://sadhna.co/products/chandan-attar-spray",
        image: "/assets/menu/sgc-x-at-chandan-1.webp",
        aspectRatio: "4/5",
      },
      {
        title: "Gulaab attar spray",
        meta: "★ 4.8 · 245 reviews",
        price: "₹499",
        href: "https://sadhna.co/products/rose-attar-spray",
        image: "/assets/menu/sgc-x-at-rose-1.webp",
        aspectRatio: "4/5",
      },
    ],
  },
  perfume: {
    key: "perfume",
    eyebrow: "Shop perfume",
    bigLinks: [
      { label: "Kavach", href: "https://sadhna.co/products/kavach-body-perfume-30-ml" },
      {
        label: "Samriddh",
        href: "https://sadhna.co/products/samriddh-body-perfume-30-ml",
      },
      { label: "Abhay", href: "https://sadhna.co/products/abhay-body-perfume-30-ml" },
      { label: "Sthir", href: "https://sadhna.co/products/sthir-body-perfume-30-ml" },
      { label: "Yash", href: "https://sadhna.co/products/yash-body-perfume-30-ml" },
      { label: "Yoddha", href: "https://sadhna.co/products/yoddha-body-perfume-30-ml" },
    ],
    allLink: {
      label: "All perfumes",
      href: "/collections/body-perfume",
    },
    columns: [
      {
        heading: "Explore",
        links: [
          {
            label: "Pick your 3 bottles",
            href: "/collections/body-perfume",
          },
          {
            label: "Alcohol-free body perfume",
            href: "/collections/body-perfume",
          },
        ],
      },
    ],
    featured: [
      {
        title: "Kavach",
        meta: "★ 4.9 · 40 reviews",
        price: "₹999",
        href: "https://sadhna.co/products/kavach-body-perfume-30-ml",
        image: "/assets/menu/sgc-x-pe-kavach-1.webp",
        aspectRatio: "4/5",
      },
      {
        title: "Samriddh",
        meta: "★ 4.8 · 52 reviews",
        price: "₹999",
        href: "https://sadhna.co/products/samriddh-body-perfume-30-ml",
        image: "/assets/menu/sgc-x-pe-samriddh-1.webp",
        aspectRatio: "4/5",
      },
    ],
  },
  gifts: {
    key: "gifts",
    eyebrow: "Shop gifts & combos",
    bigLinks: [
      {
        label: "Shri Ram Uphaar gift box",
        href: "https://sadhna.co/products/shri-ram-uphaar-gift-box",
      },
      {
        label: "Ganesha pujan set",
        href: "https://sadhna.co/products/ganesha-pujan-combo",
      },
      {
        label: "Lakshmi pujan set",
        href: "https://sadhna.co/products/maa-lakshmi-pujan-combo",
      },
      {
        label: "Grah Shuddhi set",
        href: "https://sadhna.co/products/grah-shuddhi-combo",
      },
      {
        label: "Sampoorna, our biggest set",
        href: "https://sadhna.co/products/ultimate-fragrance-set",
      },
    ],
    allLink: {
      label: "All sets",
      href: "/collections/combos",
    },
    columns: [
      {
        heading: "Try first",
        links: [
          {
            label: "Trial pack combo",
            href: "https://sadhna.co/products/trial-pack-combo",
          },
        ],
      },
    ],
    featured: [
      {
        title: "Ganesha pujan set",
        meta: "★ 4.9 · 163 reviews",
        price: "₹799",
        href: "https://sadhna.co/products/ganesha-pujan-combo",
        image: "/assets/menu/sgc-x-co-ganesh-1.webp",
        aspectRatio: "4/5",
      },
      {
        title: "Lakshmi pujan set",
        meta: "★ 4.8 · 180 reviews",
        price: "₹799",
        href: "https://sadhna.co/products/maa-lakshmi-pujan-combo",
        image: "/assets/menu/sgc-x-co-lakshmi-1.webp",
        aspectRatio: "4/5",
      },
    ],
  },
  offers: {
    key: "offers",
    eyebrow: "Shop offers",
    bigLinks: [
      { label: "Any 3 packs + free attar spray", href: ANY_THREE_OFFER_URL },
      {
        label: "Havan cups, all 3",
        href: "https://sadhna.co/products/havan-cup-combo-pack",
      },
      {
        label: "All 6 dhoop cones",
        href: "https://sadhna.co/products/combo-pack-charcoal-free-dhoop-cones",
      },
      {
        label: "All 6 attar sprays",
        href: "https://sadhna.co/products/all-attar-spray-pack",
      },
      {
        label: "Pick your 3 perfumes",
        href: "/collections/body-perfume",
      },
    ],
    allLink: {
      label: "Any 3 for ₹1,099",
      href: ANY_THREE_OFFER_URL,
    },
    columns: [
      {
        heading: "Try first",
        links: [
          {
            label: "Trial pack combo",
            href: "https://sadhna.co/products/trial-pack-combo",
          },
        ],
      },
    ],
    featured: [
      {
        title: "Any 3 packs + free attar spray",
        meta: "You save ₹698",
        price: "₹1,099",
        href: ANY_THREE_OFFER_URL,
        image: "/assets/menu/sgc-home-any3.webp",
        aspectRatio: "1/1",
      },
      {
        title: "Havan cups, all 3",
        meta: "★ 4.8 · 467 reviews",
        price: "₹1,299",
        href: "https://sadhna.co/products/havan-cup-combo-pack",
        image: "/assets/menu/sgc-x-cup-combo-1.webp",
        aspectRatio: "1/1",
      },
    ],
  },
};

export const MOBILE_CATEGORY_TILES: MobileCategoryTile[] = [
  {
    key: "incense",
    title: "Incense ›",
    hindi: "अगरबत्ती",
    priceHint: "from ₹349",
    image: "/assets/menu/sgc-mn-t-incense.webp",
    lqipGradient:
      "linear-gradient(90deg,#ceb59b,#e3d1be,#e5d4c3,#e0cbb6) 0 0/100% 50% no-repeat,linear-gradient(90deg,#d0baa3,#a88a6a,#dec6aa,#eee0d0) 0 100%/100% 50% no-repeat",
  },
  {
    key: "perfume",
    title: "Body perfume ›",
    hindi: "परफ्यूम",
    priceHint: "₹999",
    image: "/assets/menu/sgc-mn-t-perfume.webp",
    lqipGradient:
      "linear-gradient(90deg,#ccb59c,#e5d2bc,#efe0ce,#eedfcd) 0 0/100% 50% no-repeat,linear-gradient(90deg,#cfb193,#a3876a,#caae91,#e3cbae) 0 100%/100% 50% no-repeat",
    isNew: true,
  },
  {
    key: "havan",
    title: "Havan cups ›",
    hindi: "हवन कप",
    priceHint: "from ₹599",
    image: "/assets/menu/sgc-mn-t-havan.webp",
    lqipGradient:
      "linear-gradient(90deg,#cab099,#d8c2ac,#dcc9b2,#ebdbc7) 0 0/100% 50% no-repeat,linear-gradient(90deg,#c2a68b,#c09f86,#c6a98b,#dec7ab) 0 100%/100% 50% no-repeat",
  },
  {
    key: "dhoop",
    title: "Dhoop cones ›",
    hindi: "धूप",
    priceHint: "from ₹399",
    image: "/assets/menu/sgc-mn-t-dhoop.webp",
    lqipGradient:
      "linear-gradient(90deg,#d0b99c,#d9c5ab,#d6c4a9,#e5d2bb) 0 0/100% 50% no-repeat,linear-gradient(90deg,#c8b198,#c7b197,#ddccb5,#eadcc6) 0 100%/100% 50% no-repeat",
  },
  {
    key: "spray",
    title: "Attar spray ›",
    hindi: "इत्र स्प्रे",
    priceHint: "from ₹499",
    image: "/assets/menu/sgc-mn-t-spray.webp",
    lqipGradient:
      "linear-gradient(90deg,#452520,#492721,#63463d,#d4b7a1) 0 0/100% 50% no-repeat,linear-gradient(90deg,#5e3c2f,#8b7865,#7f6a5d,#7b5747) 0 100%/100% 50% no-repeat",
  },
  {
    key: "gifts",
    title: "Gifts & sets ›",
    hindi: "उपहार",
    priceHint: "from ₹749",
    image: "/assets/menu/sgc-mn-t-gifts.webp",
    lqipGradient:
      "linear-gradient(90deg,#b89b80,#ceb6a7,#dfc3b3,#d1baa1) 0 0/100% 50% no-repeat,linear-gradient(90deg,#c0a891,#b79c89,#cbac9f,#ddc6b4) 0 100%/100% 50% no-repeat",
  },
];

export const MOBILE_SCENT_STRIP = [
  {
    name: "Chandan",
    href: "https://sadhna.co/products/sandalwood-refill-pack",
    image: "/assets/menu/sgc-mn-s-sandalwood.webp",
  },
  {
    name: "Mogra",
    href: "https://sadhna.co/products/jasmine-refill-pack",
    image: "/assets/menu/sgc-mn-s-jasmine.webp",
  },
  {
    name: "Nagchampa",
    href: "https://sadhna.co/products/nagchampa-refill-pack",
    image: "/assets/menu/sgc-mn-s-nagchampa.webp",
  },
  {
    name: "Kesar Chandan",
    href: "https://sadhna.co/products/kesar-chandan-refill-pack",
    image: "/assets/menu/sgc-mn-s-kesar-chandan.webp",
  },
  {
    name: "Gulaab",
    href: "https://sadhna.co/products/rose-refill-pack",
    image: "/assets/menu/sgc-mn-s-rose.webp",
  },
  {
    name: "Devi",
    href: "https://sadhna.co/products/devi-refill-pack",
    image: "/assets/menu/sgc-mn-s-devi.webp",
  },
  {
    name: "Bhairav",
    href: "https://sadhna.co/products/bhairav-refill-pack",
    image: "/assets/menu/sgc-mn-s-bhairav.webp",
  },
  {
    name: "Kapoor",
    href: "https://sadhna.co/products/camphor-refill-pack",
    image: "/assets/menu/sgc-mn-s-camphor.webp",
  },
  {
    name: "Havan",
    href: "https://sadhna.co/products/havan-refill-pack",
    image: "/assets/menu/sgc-mn-s-havan.webp",
  },
  {
    name: "Oudh",
    href: "https://sadhna.co/products/oudh-refill-pack",
    image: "/assets/menu/sgc-mn-s-oudh.webp",
  },
  {
    name: "Kasturi",
    href: "https://sadhna.co/products/kasturi-refill-pack",
    image: "/assets/menu/sgc-mn-s-kasturi.webp",
  },
  {
    name: "Tulsi",
    href: "https://sadhna.co/products/tulsi-bambooless-incense-sticks-refill-pack",
    image: "/assets/menu/sgc-mn-s-tulsi.webp",
  },
] as const;

export const MOBILE_POOJA_CHIPS = [
  { label: "Ganesha pujan", href: "https://sadhna.co/products/ganesha-pujan-combo" },
  { label: "Lakshmi pujan", href: "https://sadhna.co/products/maa-lakshmi-pujan-combo" },
  { label: "Grah Shuddhi", href: "https://sadhna.co/products/grah-shuddhi-combo" },
  { label: "Havan", href: "https://sadhna.co/products/havan-cup-combo-pack" },
  { label: "Shri Ram gift", href: "https://sadhna.co/products/shri-ram-uphaar-gift-box" },
] as const;

export const MOBILE_MOST_REVIEWED = [
  {
    title: "Chandan incense, 100 sticks",
    rating: "★ 4.7",
    reviews: "1,629 reviews",
    price: "₹599",
    href: "https://sadhna.co/products/sandalwood-refill-pack",
    image: "/assets/menu/sgc-mn-chandan.webp",
  },
  {
    title: "Havan cups, all 3",
    rating: "★ 4.8",
    reviews: "467 reviews",
    price: "₹1,299",
    href: "https://sadhna.co/products/havan-cup-combo-pack",
    image: "/assets/menu/sgc-mn-havan3.webp",
  },
  {
    title: "Ananta, our rarest stick",
    rating: "★ 4.8",
    reviews: "292 reviews",
    price: "₹999",
    href: "https://sadhna.co/products/ananta-an-incense-experience",
    image: "/assets/menu/sgc-mn-ananta.webp",
  },
] as const;

export const MOBILE_SUBMENUS: Record<MobileSubMenuData["key"], MobileSubMenuData> = {
  incense: {
    key: "incense",
    title: "Incense",
    hindi: "अगरबत्ती",
    seeAllLabel: "See all 12 scents →",
    seeAllHref: "/collections/incense-sticks",
    highlights: ["✓ Bambooless", "✓ IFRA-compliant fragrance", "✓ Burns 40+ min"],
    nudge: {
      title: "Buying 1? Get 3 for ₹1,099",
      subtitle: "Instead of ₹1,797 · attar spray free",
      href: "/collections/incense-sticks#box",
      image: "/assets/menu/sgc-mn-any3.webp",
    },
    products: [
      {
        tag: "MOST REVIEWED",
        title: "Chandan",
        rating: "★ 4.7",
        reviews: "1,629 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/sandalwood-refill-pack",
        image: "/assets/menu/sgc-mn-chandan.webp",
      },
      {
        title: "Nagchampa",
        rating: "★ 4.8",
        reviews: "335 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/nagchampa-refill-pack",
        image: "/assets/menu/sgc-mn-nagchampa.webp",
      },
      {
        title: "Gulaab",
        rating: "★ 4.7",
        reviews: "533 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/rose-refill-pack",
        image: "/assets/menu/sgc-mn-gulaab.webp",
      },
      {
        title: "Mogra",
        rating: "★ 4.7",
        reviews: "551 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/jasmine-refill-pack",
        image: "/assets/menu/sgc-mn-mogra.webp",
      },
      {
        title: "Kesar Chandan",
        rating: "★ 4.7",
        reviews: "473 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/kesar-chandan-refill-pack",
        image: "/assets/menu/sgc-mn-kesar.webp",
      },
      {
        tag: "SMALL PACK",
        title: "Chandan, 40 sticks",
        rating: "★ 4.8",
        reviews: "358 reviews",
        price: "₹349",
        href: "https://sadhna.co/products/godly-sandalwood",
        image: "/assets/menu/sgc-mn-g40.webp",
      },
      {
        tag: "ATTAR FREE",
        title: "Bestseller Combo, 300 sticks",
        rating: "★ 4.8",
        reviews: "478 reviews",
        price: "₹1,099",
        href: "https://sadhna.co/products/bestseller-combo-refill-pack-pack-of-300",
        image: "/assets/menu/sgc-mn-bs300.webp",
      },
      {
        title: "All 11 scents",
        rating: "★ 4.8",
        reviews: "119 reviews",
        price: "₹1,899",
        href: "https://sadhna.co/products/all-fragrance-incense-sticks-combo",
        image: "/assets/menu/sgc-mn-all11.webp",
      },
      {
        tag: "PREMIUM",
        title: "Ananta, our rarest stick",
        rating: "★ 4.8",
        reviews: "292 reviews",
        price: "₹999",
        href: "https://sadhna.co/products/ananta-an-incense-experience",
        image: "/assets/menu/sgc-mn-ananta.webp",
      },
    ],
  },
  havan: {
    key: "havan",
    title: "Havan cups",
    hindi: "हवन कप",
    seeAllLabel: "See all havan cups →",
    seeAllHref: "/collections/organic-havan-cups",
    highlights: ["✓ Desi cow dung + herbs", "✓ Sun-dried by hand"],
    nudge: {
      title: "All 3 for ₹1,299",
      subtitle: "Instead of ₹1,499 · 60 cups",
      href: "https://sadhna.co/products/havan-cup-combo-pack",
      image: "/assets/menu/sgc-mn-havan3.webp",
    },
    products: [
      {
        tag: "BEST VALUE",
        title: "Havan cups, all 3",
        rating: "★ 4.8",
        reviews: "467 reviews",
        price: "₹1,299",
        href: "https://sadhna.co/products/havan-cup-combo-pack",
        image: "/assets/menu/sgc-mn-havan3.webp",
      },
      {
        title: "Chandan havan cups",
        rating: "★ 4.8",
        reviews: "475 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/sandalwood-havan-cup",
        image: "/assets/menu/sgc-mn-hv-chandan.webp",
      },
      {
        title: "Guggal havan cups",
        rating: "★ 4.8",
        reviews: "337 reviews",
        price: "₹599",
        href: "/products/guggal-havan-cup",
        image: "/assets/menu/sgc-mn-hv-guggal.webp",
      },
      {
        title: "Lobaan havan cups",
        rating: "★ 4.8",
        reviews: "319 reviews",
        price: "₹599",
        href: "https://sadhna.co/products/loban-havan-cup",
        image: "/assets/menu/sgc-mn-hv-lobaan.webp",
      },
      {
        title: "30-day pack, 30 cups",
        price: "₹799",
        href: "https://sadhna.co/products/3-in-1-havan-cups-combo-30-cups-chandan-lobaan-guggal",
        image: "/assets/menu/sgc-mn-hv30.webp",
      },
    ],
  },
  dhoop: {
    key: "dhoop",
    title: "Dhoop cones",
    hindi: "धूप",
    seeAllLabel: "See all 6 dhoop scents →",
    seeAllHref: "/collections/charcoal-free-dhoop-cones",
    highlights: ["✓ Charcoal-free cones", "✓ 6 scents"],
    nudge: {
      title: "All 6 scents for ₹1,299",
      subtitle: "One cone of each scent to try",
      href: "https://sadhna.co/products/combo-pack-charcoal-free-dhoop-cones",
      image: "/assets/menu/sgc-mn-dhoop6.webp",
    },
    products: [
      {
        tag: "BEST VALUE",
        title: "All 6 dhoop cones",
        rating: "★ 4.8",
        reviews: "217 reviews",
        price: "₹1,299",
        href: "https://sadhna.co/products/combo-pack-charcoal-free-dhoop-cones",
        image: "/assets/menu/sgc-mn-dhoop6.webp",
      },
    ],
  },
  spray: {
    key: "spray",
    title: "Attar spray",
    hindi: "इत्र स्प्रे",
    seeAllLabel: "See all 6 sprays →",
    seeAllHref: "/collections/attar-spray",
    highlights: ["✓ Alcohol-free", "✓ 6 scents"],
    nudge: {
      title: "All 6 for ₹1,599",
      subtitle: "Every scent in one set",
      href: "https://sadhna.co/products/all-attar-spray-pack",
      image: "/assets/menu/sgc-mn-spray6.webp",
    },
    products: [
      {
        tag: "BEST VALUE",
        title: "All 6 pooja sprays",
        rating: "★ 4.8",
        reviews: "206 reviews",
        price: "₹1,599",
        href: "https://sadhna.co/products/all-attar-spray-pack",
        image: "/assets/menu/sgc-mn-spray6.webp",
      },
      {
        title: "4 pooja sprays",
        rating: "★ 4.8",
        reviews: "232 reviews",
        price: "₹1,299",
        href: "https://sadhna.co/products/attar-spray-combo-pack-400-ml",
        image: "/assets/menu/sgc-mn-spray4.webp",
      },
    ],
  },
  perfume: {
    key: "perfume",
    title: "Body perfume",
    hindi: "अल्कोहल-फ्री परफ्यूम",
    seeAllLabel: "See all perfumes →",
    seeAllHref: "/collections/body-perfume",
    highlights: ["✓ Alcohol-free", "✓ Lasts up to 24 hours"],
    nudge: {
      title: "Pick your 3 bottles",
      subtitle: "Mix any scents",
      href: "/collections/body-perfume",
      image: "/assets/menu/sgc-mn-pick3.webp",
    },
    products: [
      {
        tag: "NEW",
        title: "Kavach",
        rating: "★ 4.9",
        reviews: "40 reviews",
        price: "₹999",
        href: "https://sadhna.co/products/kavach-body-perfume-30-ml",
        image: "/assets/menu/sgc-mn-kavach.webp",
      },
      {
        title: "Samriddh",
        rating: "★ 4.8",
        reviews: "52 reviews",
        price: "₹999",
        href: "https://sadhna.co/products/samriddh-body-perfume-30-ml",
        image: "/assets/menu/sgc-mn-samriddh.webp",
      },
      {
        title: "Abhay",
        rating: "★ 4.7",
        reviews: "47 reviews",
        price: "₹999",
        href: "https://sadhna.co/products/abhay-body-perfume-30-ml",
        image: "/assets/menu/sgc-mn-abhay.webp",
      },
      {
        title: "Sthir",
        rating: "★ 4.8",
        reviews: "44 reviews",
        price: "₹999",
        href: "https://sadhna.co/products/sthir-body-perfume-30-ml",
        image: "/assets/menu/sgc-mn-sthir.webp",
      },
      {
        title: "Yash",
        rating: "★ 4.9",
        reviews: "30 reviews",
        price: "₹999",
        href: "https://sadhna.co/products/yash-body-perfume-30-ml",
        image: "/assets/menu/sgc-mn-yash.webp",
      },
      {
        title: "Yoddha",
        rating: "★ 4.9",
        reviews: "26 reviews",
        price: "₹999",
        href: "https://sadhna.co/products/yoddha-body-perfume-30-ml",
        image: "/assets/menu/sgc-mn-yoddha.webp",
      },
    ],
  },
  gifts: {
    key: "gifts",
    title: "Gifts & sets",
    hindi: "उपहार",
    seeAllLabel: "See all sets →",
    seeAllHref: "/collections/combos",
    highlights: ["✓ Gift-ready boxes", "✓ Pooja sets for every occasion"],
    nudge: {
      title: "Pooja sets from ₹799",
      subtitle: "Ganesha, Lakshmi, Grah Shuddhi",
      href: "/collections/combos",
      image: "/assets/menu/sgc-mn-ganesha.webp",
    },
    products: [
      {
        tag: "GIFT BOX",
        title: "Shri Ram Uphaar gift box",
        rating: "★ 4.9",
        reviews: "87 reviews",
        price: "₹1,999",
        href: "https://sadhna.co/products/shri-ram-uphaar-gift-box",
        image: "/assets/menu/sgc-mn-shriram.webp",
      },
      {
        title: "Ganesha pujan set",
        rating: "★ 4.9",
        reviews: "163 reviews",
        price: "₹799",
        href: "https://sadhna.co/products/ganesha-pujan-combo",
        image: "/assets/menu/sgc-mn-ganesha.webp",
      },
      {
        title: "Lakshmi pujan set",
        rating: "★ 4.8",
        reviews: "180 reviews",
        price: "₹799",
        href: "https://sadhna.co/products/maa-lakshmi-pujan-combo",
        image: "/assets/menu/sgc-mn-lakshmi.webp",
      },
      {
        title: "Grah Shuddhi set",
        rating: "★ 4.8",
        reviews: "151 reviews",
        price: "₹799",
        href: "https://sadhna.co/products/grah-shuddhi-combo",
        image: "/assets/menu/sgc-mn-grah.webp",
      },
      {
        title: "Sampoorna, our biggest set",
        rating: "★ 4.8",
        reviews: "49 reviews",
        price: "₹5,499",
        href: "https://sadhna.co/products/ultimate-fragrance-set",
        image: "/assets/menu/sgc-mn-sampoorna.webp",
      },
    ],
  },
};

export const FOOTER_FACTS = [
  {
    id: "delivery",
    icon: "box" as const,
    title: "Delivery",
    subtitle: "Ships in 24 hours · Delivered in 3–4 days",
    body: "Ships in 24 hours. Delivered in 3–4 days.",
  },
  {
    id: "payment",
    icon: "card" as const,
    title: "Payment",
    subtitle: "UPI, card or cash on delivery",
    body: "UPI, card or cash on delivery. Pay online and delivery is free. Cash on delivery is ₹50 extra.",
  },
  {
    id: "exchange",
    icon: "swap" as const,
    title: "Exchange",
    subtitle: "Tell us within 24 hours",
    body: "Tell us within 24 hours of delivery. Send a photo or video. We exchange damaged, wrong or missing items. Opened or used items cannot be exchanged.",
  },
] as const;

export const FOOTER_LINK_GROUPS = [
  {
    id: "shop",
    title: "Shop",
    links: [
      { label: "Incense sticks", href: "/collections/incense-sticks" },
      {
        label: "Dhoop cones",
        href: "/collections/charcoal-free-dhoop-cones",
      },
      { label: "Havan cups", href: "/collections/organic-havan-cups" },
      { label: "Attar sprays", href: "/collections/attar-spray" },
      { label: "Refill packs", href: "/collections/incense-sticks" },
      {
        label: "Trial packs",
        href: "https://sadhna.co/products/trial-pack-combo",
        desktopHidden: true,
      },
      { label: "Combos", href: "/collections/combos" },
      { label: "Shop all", href: "/collections" },
    ],
  },
  {
    id: "policies",
    title: "Policies",
    links: [
      { label: "Return & refund", href: "https://sadhna.co/policies/refund-policy" },
      { label: "Shipping", href: "https://sadhna.co/policies/shipping-policy" },
      { label: "Terms", href: "https://sadhna.co/policies/terms-of-service" },
      { label: "Privacy", href: "https://sadhna.co/policies/privacy-policy" },
      {
        label: "Grievance redressal",
        href: "https://sadhna.co/pages/grievance-redressal",
      },
      {
        label: "Equal opportunity policy",
        href: "https://sadhna.co/pages/equal-opportunity-policy",
      },
    ],
  },
  {
    id: "about",
    title: "About Sadhna.co",
    links: [
      { label: "About us", href: "https://sadhna.co/pages/about-us" },
      { label: "Blog", href: "https://sadhna.co/blogs/hindu-rituals" },
      { label: "Contact", href: "https://sadhna.co/pages/contact" },
      { label: "My account", href: ACCOUNT_URL },
      {
        label: "Wholesale / Bulk / B2B",
        href: "https://app.powerfulform.com/share/f1xegw-fe/101344?locale=en",
      },
    ],
  },
] as const;

export const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/sadhna.co/",
    icon: "instagram" as const,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/p/Sadhnaco-61554298970432/",
    icon: "facebook" as const,
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@sadhna_co",
    icon: "youtube" as const,
  },
  {
    name: "LinkedIn",
    href: "https://in.linkedin.com/company/sadhna-co",
    icon: "linkedin" as const,
  },
  {
    name: "Pinterest",
    href: "https://www.pinterest.com/ashtavedawellnesss/",
    icon: "pinterest" as const,
  },
] as const;
