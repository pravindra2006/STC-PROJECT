import type {
  IncenseFaqItem,
  IncenseFilterOption,
  IncenseProduct,
  PurposeFacet,
  ReorderPhotoItem,
  ScentFinderPillOption,
  ScentFinderVisualOption,
  ScentTraitMetric,
  TimeFacet,
  WhyModalQuoteCard,
} from "../types";

export const INCENSE_FILTERS: readonly IncenseFilterOption[] = [
  { key: "", label: "All" },
  { key: "p", label: "Daily pooja" },
  { key: "c", label: "Calm home" },
  { key: "b", label: "Most bought" },
  { key: "t", label: "Top rated" },
];

export const INCENSE_MARQUEE_ITEMS: readonly string[] = [
  "Free shipping when you pay online",
  "Cash on delivery ₹50 extra",
  "Watch out for fake websites. Our only website is Sadhna.co",
];

export const FINDER_AROMA_OPTIONS: readonly ScentFinderVisualOption[] = [
  { value: "w", label: "Woody", image: "/assets/incense/sgc-z-sandalwood.webp" },
  { value: "l", label: "Flowery", image: "/assets/incense/sgc-z-rose.webp" },
  { value: "r", label: "Fresh", image: "/assets/incense/sgc-z-tulsi.webp" },
  { value: "h", label: "Havan", image: "/assets/incense/sgc-z-havan.webp" },
];

export const FINDER_PURPOSE_OPTIONS: readonly ScentFinderPillOption<PurposeFacet>[] = [
  { value: "p", label: "Daily pooja" },
  { value: "c", label: "Calm home" },
  { value: "g", label: "Nice smell" },
  { value: "m", label: "Meditation" },
  { value: "f", label: "Festivals" },
];

export const FINDER_TIME_OPTIONS: readonly ScentFinderPillOption<TimeFacet>[] = [
  { value: "a", label: "Morning" },
  { value: "e", label: "Evening" },
];

export const PURPOSE_LABELS: Record<PurposeFacet, string> = {
  p: "Daily pooja",
  c: "Calm home",
  g: "A nice smell",
  m: "Meditation",
  f: "Festivals",
};

export const INCENSE_PRODUCTS: readonly IncenseProduct[] = [
  {
    "name": "Chandan",
    "href": "https://sadhna.co/products/sandalwood-refill-pack",
    "variantId100": "49988015718685",
    "variantId40": "49988015751453",
    "image": "/assets/incense/sgc-z-sandalwood.webp",
    "imageAlt": "Chandan incense pack",
    "notesImage": "/assets/incense/sgc-d-chandan.webp",
    "tag": "#1 Bestseller",
    "isDesktopHiddenTag": false,
    "description": "Soft sandalwood for daily pooja",
    "reviewsLabel": "900+ reviews",
    "filterFlags": [
      "p",
      "b"
    ],
    "purposeFacets": [
      "p",
      "c",
      "m"
    ],
    "timeFacets": [
      "a"
    ],
    "aromaFacets": [
      "w"
    ],
    "notesTagline": "Not your regular sandalwood",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Soft sandalwood",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Cool khus",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Earthy patchouli",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/godly-sandalwood",
        "handle": "godly-sandalwood",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/sandalwood-refill-pack",
        "handle": "sandalwood-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Mogra",
    "href": "https://sadhna.co/products/jasmine-refill-pack",
    "variantId100": "49988015259933",
    "variantId40": "49988016242973",
    "image": "/assets/incense/sgc-z-jasmine.webp",
    "imageAlt": "Mogra incense pack",
    "notesImage": "/assets/incense/sgc-d-mogra.webp",
    "tag": "Fan favourite",
    "isDesktopHiddenTag": false,
    "description": "Fresh gajra for a warm evening",
    "reviewsLabel": "300+ reviews",
    "filterFlags": [
      "p",
      "c",
      "b",
      "t"
    ],
    "purposeFacets": [
      "p",
      "c",
      "g",
      "f"
    ],
    "timeFacets": [
      "e"
    ],
    "aromaFacets": [
      "l",
      "r"
    ],
    "notesTagline": "Not just sweet. Fresh too",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Sweet jasmine",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Green basil",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Cool eucalyptus",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/zen-jasmine",
        "handle": "zen-jasmine",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/jasmine-refill-pack",
        "handle": "jasmine-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Nagchampa",
    "href": "https://sadhna.co/products/nagchampa-refill-pack",
    "variantId100": "49988015292701",
    "variantId40": "49988013555997",
    "image": "/assets/incense/sgc-z-nagchampa.webp",
    "imageAlt": "Nagchampa incense pack",
    "notesImage": "/assets/incense/sgc-d-nagchampa.webp",
    "tag": "Harsh bought 2+ times",
    "isDesktopHiddenTag": true,
    "description": "Champa flowers, like an old mandir",
    "reviewsLabel": "200+ reviews",
    "filterFlags": [
      "p",
      "t"
    ],
    "purposeFacets": [
      "p",
      "g",
      "m"
    ],
    "timeFacets": [
      "a",
      "e"
    ],
    "aromaFacets": [
      "l"
    ],
    "notesTagline": "Champa with a hint of pear",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Warm champa",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Juicy pear",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Earthy patchouli",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/divine-nagchampa",
        "handle": "divine-nagchampa",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/nagchampa-refill-pack",
        "handle": "nagchampa-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Kesar Chandan",
    "href": "https://sadhna.co/products/kesar-chandan-refill-pack",
    "variantId100": "49988015063325",
    "variantId40": "49988015096093",
    "image": "/assets/incense/sgc-z-kesar-chandan.webp",
    "imageAlt": "Kesar Chandan incense pack",
    "notesImage": "/assets/incense/sgc-d-kesark.webp",
    "tag": "“just Superb”",
    "isDesktopHiddenTag": true,
    "description": "Rich sandalwood for evening aarti",
    "reviewsLabel": "250+ reviews",
    "filterFlags": [
      "p",
      "c"
    ],
    "purposeFacets": [
      "p",
      "c",
      "m",
      "f"
    ],
    "timeFacets": [
      "e"
    ],
    "aromaFacets": [
      "w"
    ],
    "notesTagline": "Sandalwood, for evening aarti",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Rich sandalwood",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Cool khus",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Warm patchouli",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/kesar-chandan-incense-bambooless-stick",
        "handle": "kesar-chandan-incense-bambooless-stick",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/kesar-chandan-refill-pack",
        "handle": "kesar-chandan-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Gulaab",
    "href": "https://sadhna.co/products/rose-refill-pack",
    "variantId100": "49988015685917",
    "variantId40": "49988016144669",
    "image": "/assets/incense/sgc-z-rose.webp",
    "imageAlt": "Gulaab incense pack",
    "notesImage": "/assets/incense/sgc-d-gulaab.webp",
    "tag": "Top 3",
    "isDesktopHiddenTag": false,
    "description": "Fresh roses on your pooja thali",
    "reviewsLabel": "350+ reviews",
    "filterFlags": [
      "b"
    ],
    "purposeFacets": [
      "p",
      "g"
    ],
    "timeFacets": [
      "a"
    ],
    "aromaFacets": [
      "l"
    ],
    "notesTagline": "Rose with a fresh green side",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Sweet rose",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Green galbanum",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Earthy patchouli",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/whispers-of-rose-incense-sticks",
        "handle": "whispers-of-rose-incense-sticks",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/rose-refill-pack",
        "handle": "rose-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Devi",
    "href": "https://sadhna.co/products/devi-refill-pack",
    "variantId100": "50400440746269",
    "variantId40": "49988013490461",
    "image": "/assets/incense/sgc-z-devi.webp",
    "imageAlt": "Devi incense pack",
    "notesImage": "/assets/incense/sgc-d-devi.webp",
    "tag": "Riitu bought it again",
    "isDesktopHiddenTag": true,
    "description": "Jasmine garland for evening pooja",
    "reviewsLabel": "200+ reviews",
    "filterFlags": [],
    "purposeFacets": [
      "p",
      "g",
      "f"
    ],
    "timeFacets": [
      "e"
    ],
    "aromaFacets": [
      "l"
    ],
    "notesTagline": "Not your plain jasmine",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Full jasmine",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Fresh basil",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Soft musk",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/devi-sadhna",
        "handle": "devi-sadhna",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/devi-refill-pack",
        "handle": "devi-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Bhairav",
    "href": "https://sadhna.co/products/bhairav-refill-pack",
    "variantId100": "49988013162781",
    "variantId40": "49988013130013",
    "image": "/assets/incense/sgc-z-bhairav.webp",
    "imageAlt": "Bhairav incense pack",
    "notesImage": "/assets/incense/sgc-d-bhairav.webp",
    "tag": "“10/10 from me!”",
    "isDesktopHiddenTag": true,
    "description": "Deep guggal for a quiet evening",
    "reviewsLabel": "150+ reviews",
    "filterFlags": [],
    "purposeFacets": [
      "p",
      "m"
    ],
    "timeFacets": [
      "e"
    ],
    "aromaFacets": [
      "h"
    ],
    "notesTagline": "Guggal with a green side",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Deep guggal",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Green rosemary",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Earthy patchouli",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/bhairav-sadhna",
        "handle": "bhairav-sadhna",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/bhairav-refill-pack",
        "handle": "bhairav-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Camphor",
    "href": "https://sadhna.co/products/camphor-refill-pack",
    "variantId100": "49988013261085",
    "variantId40": "49988013195549",
    "image": "/assets/incense/sgc-z-camphor.webp",
    "imageAlt": "Camphor incense pack",
    "notesImage": "/assets/incense/sgc-d-camphor.webp",
    "tag": "“such an elegant fragrance”",
    "isDesktopHiddenTag": true,
    "description": "Cool kapoor at aarti time",
    "reviewsLabel": "150+ reviews",
    "filterFlags": [
      "p"
    ],
    "purposeFacets": [
      "p",
      "f"
    ],
    "timeFacets": [
      "a",
      "e"
    ],
    "aromaFacets": [
      "r",
      "h"
    ],
    "notesTagline": "Kapoor with an extra cool side",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Sharp camphor",
        "topPercent": "47%"
      },
      {
        "label": "Base",
        "value": "Cool eucalyptus",
        "topPercent": "72%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/camphor-bambooless-incense-sticks",
        "handle": "camphor-bambooless-incense-sticks",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/camphor-refill-pack",
        "handle": "camphor-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Havan",
    "href": "https://sadhna.co/products/havan-refill-pack",
    "variantId100": "49988014244125",
    "variantId40": "49988014178589",
    "image": "/assets/incense/sgc-z-havan.webp",
    "imageAlt": "Havan incense pack",
    "notesImage": "/assets/incense/sgc-d-havan.webp",
    "tag": "“everyone in family enjoys”",
    "isDesktopHiddenTag": true,
    "description": "Warm clove, like a havan at home",
    "reviewsLabel": "100+ reviews",
    "filterFlags": [
      "c",
      "t"
    ],
    "purposeFacets": [
      "p",
      "f"
    ],
    "timeFacets": [
      "a"
    ],
    "aromaFacets": [
      "h"
    ],
    "notesTagline": "A warm havan, in one stick",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Warm clove",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Spicy kokila",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Soft sandalwood",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/havan-bambooless-incense-sticks",
        "handle": "havan-bambooless-incense-sticks",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/havan-refill-pack",
        "handle": "havan-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Oudh",
    "href": "https://sadhna.co/products/oudh-refill-pack",
    "variantId100": "49988015489309",
    "variantId40": "49988013359389",
    "image": "/assets/incense/sgc-z-oudh.webp",
    "imageAlt": "Oudh incense pack",
    "notesImage": "/assets/incense/sgc-d-oudh.webp",
    "tag": "“Perfect for prayer times”",
    "isDesktopHiddenTag": true,
    "description": "Deep oudh wood when guests visit",
    "reviewsLabel": "150+ reviews",
    "filterFlags": [
      "c",
      "b"
    ],
    "purposeFacets": [
      "c",
      "g",
      "m"
    ],
    "timeFacets": [
      "e"
    ],
    "aromaFacets": [
      "w"
    ],
    "notesTagline": "Oudh with a cool side",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Deep oudh",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Cool khus",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Earthy patchouli",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/oudh-bambooless-incense-stick",
        "handle": "oudh-bambooless-incense-stick",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/oudh-refill-pack",
        "handle": "oudh-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Kasturi",
    "href": "https://sadhna.co/products/kasturi-refill-pack",
    "variantId100": "49988015030557",
    "variantId40": "49988014932253",
    "image": "/assets/incense/sgc-z-kasturi.webp",
    "imageAlt": "Kasturi incense pack",
    "notesImage": "/assets/incense/sgc-d-kasturi.webp",
    "tag": "“ordered it many times”",
    "isDesktopHiddenTag": true,
    "description": "Sweet lily and rose after aarti",
    "reviewsLabel": "150+ reviews",
    "filterFlags": [
      "c",
      "t"
    ],
    "purposeFacets": [
      "c",
      "g"
    ],
    "timeFacets": [
      "e"
    ],
    "aromaFacets": [
      "l"
    ],
    "notesTagline": "Not your usual kasturi",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Fresh lily",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Sweet rose",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Warm amber",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/kasturi-2",
        "handle": "kasturi-2",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/kasturi-refill-pack",
        "handle": "kasturi-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  },
  {
    "name": "Tulsi Rani",
    "href": "https://sadhna.co/products/tulsi-bambooless-incense-sticks-refill-pack",
    "variantId100": "49988016079133",
    "variantId40": "50707997524253",
    "image": "/assets/incense/sgc-z-tulsi.webp",
    "imageAlt": "Tulsi Rani incense pack",
    "notesImage": "/assets/incense/sgc-d-tulsik.webp",
    "tag": "“the mild perfume lingers”",
    "isDesktopHiddenTag": true,
    "description": "Green tulsi for an early morning",
    "reviewsLabel": "150+ reviews",
    "filterFlags": [
      "p",
      "t"
    ],
    "purposeFacets": [
      "p",
      "c"
    ],
    "timeFacets": [
      "a"
    ],
    "aromaFacets": [
      "r"
    ],
    "notesTagline": "More than plain tulsi",
    "notesLayers": [
      {
        "label": "Top",
        "value": "Green basil",
        "topPercent": "39.2%"
      },
      {
        "label": "Middle",
        "value": "Earthy khus",
        "topPercent": "60.2%"
      },
      {
        "label": "Base",
        "value": "Cool eucalyptus",
        "topPercent": "81.2%"
      }
    ],
    "packs": [
      {
        "quantity": 40,
        "price": 349,
        "compareAtPrice": 449,
        "href": "https://sadhna.co/products/tulsi-rani-bambooless-incense",
        "handle": "tulsi-rani-bambooless-incense",
        "label": "40",
        "ariaLabel": "40 sticks"
      },
      {
        "quantity": 100,
        "price": 599,
        "compareAtPrice": 849,
        "href": "https://sadhna.co/products/tulsi-bambooless-incense-sticks-refill-pack",
        "handle": "tulsi-bambooless-incense-sticks-refill-pack",
        "label": "100 sticks",
        "ariaLabel": "100 sticks"
      }
    ]
  }
];

export const REORDER_PHOTOS: readonly ReorderPhotoItem[] = [
  {
    "image": "/assets/incense/sgc-u479.webp",
    "alt": "Usha with a Sadhna pack",
    "author": "Usha",
    "quote": "“again loved the packaging”"
  },
  {
    "image": "/assets/incense/sgc-u356.webp",
    "alt": "Shilpesh with a Sadhna pack",
    "author": "Shilpesh",
    "quote": "“Very nice fragrance”"
  },
  {
    "image": "/assets/incense/sgc-u154.webp",
    "alt": "Shruti with a Sadhna pack",
    "author": "Shruti",
    "quote": "“nice products”"
  },
  {
    "image": "/assets/incense/sgc-u386.webp",
    "alt": "Aman with a Sadhna pack",
    "author": "Aman",
    "quote": "“very nice and subtle”"
  },
  {
    "image": "/assets/incense/sgc-u400.webp",
    "alt": "Aarathi with a Sadhna pack",
    "author": "Aarathi",
    "quote": "“I feel the same energy of love”"
  },
  {
    "image": "/assets/incense/sgc-u408.webp",
    "alt": "Sajish with a Sadhna pack",
    "author": "Sajish",
    "quote": "“Great product”"
  },
  {
    "image": "/assets/incense/sgc-u499.webp",
    "alt": "Mohanavamsi with a Sadhna pack",
    "author": "MohanaVamsi",
    "quote": "“Home feels like a temple.”"
  },
  {
    "image": "/assets/incense/sgc-u282.webp",
    "alt": "Navneet with a Sadhna pack",
    "author": "Navneet",
    "quote": "“brilliant packaging. Loved it”"
  },
  {
    "image": "/assets/incense/sgc-u175.webp",
    "alt": "Anjali with a Sadhna pack",
    "author": "Anjali",
    "quote": "“I love the fragrance.”"
  },
  {
    "image": "/assets/incense/sgc-u488.webp",
    "alt": "Medha with a Sadhna pack",
    "author": "Medha",
    "quote": "“Best quality”"
  },
  {
    "image": "/assets/incense/sgc-u470.webp",
    "alt": "Harsh with a Sadhna pack",
    "author": "Harsh"
  },
  {
    "image": "/assets/incense/sgc-u84.webp",
    "alt": "Deepmala with a Sadhna pack",
    "author": "Deepmala",
    "quote": "“smells really good”"
  },
  {
    "image": "/assets/incense/sgc-u340.webp",
    "alt": "Kajal with a Sadhna pack",
    "author": "Kajal",
    "quote": "“the fragrance is pleasent”"
  },
  {
    "image": "/assets/incense/sgc-u101.webp",
    "alt": "Satbir with a Sadhna pack",
    "author": "Satbir"
  },
  {
    "image": "/assets/incense/sgc-u114.webp",
    "alt": "Neha with a Sadhna pack",
    "author": "Neha"
  },
  {
    "image": "/assets/incense/sgc-u402.webp",
    "alt": "Brihaspati with a Sadhna pack",
    "author": "Brihaspati",
    "quote": "“my family is pretty happy”"
  },
  {
    "image": "/assets/incense/sgc-u387.webp",
    "alt": "Falguni with a Sadhna pack",
    "author": "Falguni"
  },
  {
    "image": "/assets/incense/sgc-u484.webp",
    "alt": "Amietabh with a Sadhna pack",
    "author": "Amietabh"
  },
  {
    "image": "/assets/incense/sgc-u98.webp",
    "alt": "Smriti with a Sadhna pack",
    "author": "Smriti",
    "quote": "“I liked the oud fragrance”"
  },
  {
    "image": "/assets/incense/sgc-u437.webp",
    "alt": "Shridhar with a Sadhna pack",
    "author": "Shridhar"
  },
  {
    "image": "/assets/incense/sgc-u357.webp",
    "alt": "Erukulla with a Sadhna pack",
    "author": "Erukulla"
  },
  {
    "image": "/assets/incense/sgc-u303.webp",
    "alt": "Amit with a Sadhna pack",
    "author": "Amit"
  },
  {
    "image": "/assets/incense/sgc-u121.webp",
    "alt": "Kangana with a Sadhna pack",
    "author": "Kangana",
    "quote": "“Loved the purity it brings”"
  },
  {
    "image": "/assets/incense/sgc-u213.webp",
    "alt": "Rohini with a Sadhna pack",
    "author": "Rohini"
  },
  {
    "image": "/assets/incense/sgc-u412.webp",
    "alt": "Puneet with a Sadhna pack",
    "author": "Puneet",
    "quote": "“made my home divine”"
  },
  {
    "image": "/assets/incense/sgc-u390.webp",
    "alt": "Nilanjan with a Sadhna pack",
    "author": "Nilanjan"
  },
  {
    "image": "/assets/incense/sgc-u396.webp",
    "alt": "Renu with a Sadhna pack",
    "author": "Renu",
    "quote": "“Fragrance is good”"
  },
  {
    "image": "/assets/incense/sgc-u344.webp",
    "alt": "Punit with a Sadhna pack",
    "author": "Punit"
  },
  {
    "image": "/assets/incense/sgc-u258.webp",
    "alt": "Sujay with a Sadhna pack",
    "author": "Sujay",
    "quote": "“very good product”"
  },
  {
    "image": "/assets/incense/sgc-u374.webp",
    "alt": "Sudipto with a Sadhna pack",
    "author": "Sudipto"
  },
  {
    "image": "/assets/incense/sgc-u419.webp",
    "alt": "Kanchan with a Sadhna pack",
    "author": "Kanchan",
    "quote": "“V.good sadhna dhoop stick”"
  },
  {
    "image": "/assets/incense/sgc-u326.webp",
    "alt": "Krishnan with a Sadhna pack",
    "author": "Krishnan"
  },
  {
    "image": "/assets/incense/sgc-u183.webp",
    "alt": "Hema with a Sadhna pack",
    "author": "Hema"
  },
  {
    "image": "/assets/incense/sgc-u256.webp",
    "alt": "Rahul with a Sadhna pack",
    "author": "Rahul"
  }
];

export const INCENSE_FAQS: readonly IncenseFaqItem[] = [
  {
    "question": "Why is it ₹599?",
    "answer": "You get 100 handmade sticks and a free stand. ₹5.99 a stick. Any 3 packs: ₹3.66 a stick.",
    "defaultOpen": true
  },
  {
    "question": "Will I like the smell?",
    "answer": "Read the notes on each card and what buyers say. Not sure? Pick any 3 scents."
  },
  {
    "question": "Which one should I pick?",
    "answer": "Start with Chandan. It is our top seller: soft sandalwood for daily pooja."
  },
  {
    "question": "When will it come?",
    "answer": "Ships in 24 hours. Delivered in 3–4 days."
  },
  {
    "question": "What if it comes broken or wrong?",
    "answer": "Send us a photo or video within 24 hours. We will change a broken, wrong or missing item. We can't take back an opened pack."
  },
  {
    "question": "How can I pay?",
    "answer": "Pay by UPI, card or cash. Pay online: free delivery. Cash on delivery: ₹50 extra."
  },
  {
    "question": "What are bambooless incense sticks?",
    "answer": "They are incense sticks with no bamboo stick inside. The whole stick is made of herbs, resin and fragrance oil."
  },
  {
    "question": "What are the benefits of bambooless incense sticks vs regular incense sticks?",
    "answer": "There is no bamboo inside, so no bamboo burns. Our sticks give low smoke, and one stick burns for 40+ minutes."
  },
  {
    "question": "Which are the best bambooless agarbatti brands in India?",
    "answer": "Sadhna.co is one. We make bambooless agarbatti by hand in India, in 12 scents like Chandan, Oudh, Gulaab and Camphor."
  },
  {
    "question": "How long do bambooless incense sticks burn?",
    "answer": "One stick burns for 40+ minutes. A pack of 100 sticks lasts 100 days at one stick a day."
  },
  {
    "question": "Why use charcoal-free bambooless agarbatti for daily pooja?",
    "answer": "It has no charcoal and no bamboo. It burns slow and steady, so one stick lasts your whole pooja."
  }
];

export const STICK_BENEFITS: readonly string[] = [
  "Herbs and resins like jatamansi, sugandh kokila, amber and benzoin",
  "IFRA compliant essential oils",
  "No bamboo core",
  "Sun-dried by hand",
  "Burns for 40+ minutes",
];

export const STICK_INGREDIENTS: readonly string[] = [
  "Jatamansi",
  "Sugandh kokila",
  "Resin dust",
  "Amber",
  "Benzoin",
  "Joss powder",
  "Pine powder",
  "Guar gum",
  "Essential oil (IFRA compliant)",
  "Sadhna.co secret herbs",
];

export const MATERIAL_CRAFT_NOTES: readonly { term: string; detail: string }[] = [
  { term: "Essential oils", detail: "IFRA compliant. Made to spread the smell when the stick burns." },
  { term: "Best raw herbs", detail: "We buy only the best herbs and resins. Good herbs cost more." },
  { term: "Price changes", detail: "Herbs are crops. Their price goes up and down. We never change the recipe to save money." },
  { term: "Dried by hand", detail: "We dry every stick by hand, not in a machine. This keeps the herbs fresh till you light them." },
  { term: "Kept with care", detail: "We keep everything clean and dry, so your pooja stays pavitra." },
];

export const WHY_PRICE_QUOTES: readonly WhyModalQuoteCard[] = [
  {
    image: "/assets/incense/sgc-u601.webp",
    alt: "Nageshwar, customer photo",
    quote: "“seemed slightly on the expensive side… I was pleasantly surprised by the quality”",
    author: "Nageshwar",
  },
  {
    image: "/assets/incense/sgc-u314.webp",
    alt: "Ashok, customer photo",
    quote: "“I ordered second time… cost worthy too.”",
    author: "Ashok",
  },
  {
    image: "/assets/incense/sgc-u256.webp",
    alt: "Rahul, customer photo",
    quote: "“It’s Totally Worth Buying”",
    author: "Rahul",
  },
  {
    image: "/assets/incense/sgc-u236.webp",
    alt: "Narayan, customer photo",
    quote: "“ordered 2 times ..will continue to buy .. worth it”",
    author: "Narayan",
  },
  {
    image: "/assets/incense/sgc-u131.webp",
    alt: "Rajeev, customer photo",
    quote: "“Excellent products as promised. This is my repeat order.”",
    author: "Rajeev",
  },
  {
    image: "/assets/incense/sgc-u228.webp",
    alt: "Ram, customer photo",
    quote: "“very good product and value for money”",
    author: "Ram",
  },
  {
    image: "/assets/incense/sgc-u557.webp",
    alt: "Sunil, customer photo",
    quote: "“Value for money”",
    author: "Sunil",
  },
  {
    image: "/assets/incense/sgc-u488.webp",
    alt: "Medha, customer photo",
    quote: "“Wants to become a regular customer”",
    author: "Medha",
  },
];

export const WHY_FAMILY_QUOTES: readonly WhyModalQuoteCard[] = [
  {
    image: "/assets/incense/sgc-hv-j402.webp",
    alt: "Brihaspati, customer photo",
    quote: "“my family is pretty happy with this product”",
    author: "Brihaspati",
  },
  {
    image: "/assets/incense/sgc-hv-j437.webp",
    alt: "Shridhar, customer photo",
    quote: "“everyone in my family like your product”",
    author: "Shridhar",
  },
  {
    image: "/assets/incense/sgc-hv-j42.webp",
    alt: "Gaurang, customer photo",
    quote: "“Me and my family love the smell of rose stick”",
    author: "Gaurang",
  },
  {
    image: "/assets/incense/sgc-hv-j419.webp",
    alt: "Kanchan, customer photo",
    quote: "“mere neighbour ke ghr tk jati h unko bi kafi achhi lagi”",
    author: "Kanchan",
  },
  {
    image: "/assets/incense/sgc-hv-j15.webp",
    alt: "Janhavi, customer photo",
    quote: "“mom loved it”",
    author: "Janhavi",
  },
];

export const SCENT_TRAIT_METRICS: readonly ScentTraitMetric[] = [
  {
    label: "Size",
    valueText: "3.5 inch",
    dots: ["full", "full", "full", "full", "half"],
    ariaLabel: "Size: 3.5 inch, 4.5 out of 5",
  },
  {
    label: "Burn time",
    valueText: "40+ min",
    dots: ["full", "full", "full", "full", "half"],
    ariaLabel: "Burn time: 40+ min, 4.5 out of 5",
  },
  {
    label: "Smell",
    valueText: "Strong",
    dots: ["full", "full", "full", "full", "empty"],
    ariaLabel: "Fragrance: Strong, 4 out of 5",
  },
];

export const TRUST_POLICIES: readonly { term: string; detail: string }[] = [
  { term: "Cash on delivery", detail: "Yes. Cash on delivery is ₹50 extra. Pay online: free delivery." },
  { term: "Delivery", detail: "Ships in 24 hours. Delivered in 3–4 days." },
  { term: "If it comes broken", detail: "Send us a photo or video within 24 hours. We will change a broken, wrong or missing item." },
  { term: "Our only website", detail: "sadhna.co" },
];
