import type { SgcCollectionConfig } from "@/features/sgc-collection";

export const ATTAR_COLLECTION_CONFIG: SgcCollectionConfig = {
  hero: {
    eyebrow: "Attar Spray",
    lineMain: "2 sprays to turn",
    lineEm: "your home into a temple",
  },
  filters: [
    { key: "", label: "All" },
    { key: "p", label: "Daily pooja" },
    { key: "c", label: "Calm home" },
    { key: "r", label: "Top rated" },
    { key: "b", label: "Sets" },
  ],
  marqueeItems: [
    "Free shipping when you pay online",
    "Cash on delivery ₹50 extra",
    "Watch out for fake websites. Our only website is Sadhna.co",
  ],
  marqueeAfterIndex: 1,
  bannerAfterIndex: 3,
  banner: {
    title: "All 6 sprays for ₹1,599",
    description: "Chandan, Mogra, Kasturi, Gulaab, Kewda and Rajnigandha.",
    compareAtPrice: "₹2,994",
    price: "₹1,599",
    unitPrice: "₹0.27 a spray",
    ctaLabel: "Add all 6 sprays",
    targetProductName: "All 6 sprays",
  },
  products: [
    {
      name: "Chandan",
      filterFlags: "pca",
      finderTokens: { w: "pc", t: "ae", s: "a" },
      image: "/assets/attar/sgc-x-at-chandan-1.webp",
      imageAlt: "Chandan",
      secondSlideLabel: "Notes",
      notesOverlay: {
        tagline: "Soft sandalwood for your mandir",
        image: "/assets/attar/sgc-x-at-chandan-1.webp",
        layers: [
          { label: "Smell", value: "Soft sandalwood" },
          { label: "Offer it at", value: "Morning pooja" },
          { label: "Stays", value: "4 to 6 hours" },
        ],
      },
      tag: "“calming and pure”",
      href: "https://sadhna.co/products/chandan-attar-spray",
      reviewsLabel: "50+ reviews",
      ratingAriaLabel: "★ 50+ reviews of Chandan",
      packSummaryLabel: "1,000+ sprays",
      packSummaryStrike: 649,
      variants: [
        {
          id: "49988013293853",
          label: "100 ml",
          quantity: 100,
          price: 499,
          compareAtPrice: 649,
          pricePerUnit: "₹0.50 a spray",
          description: "Soft sandalwood\nfor your mandir",
          freeNote: "An offering to God",
          tooltipTitle: "100 ml",
          whySummary:
            "2 sprays to turn your home into a temple. That is under ₹1 each time.",
          href: "https://sadhna.co/products/chandan-attar-spray",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "Mogra",
      filterFlags: "e",
      finderTokens: { w: "p", t: "ae", s: "e" },
      image: "/assets/attar/sgc-x-at-mogra-1.webp",
      imageAlt: "Mogra",
      secondSlideLabel: "Notes",
      notesOverlay: {
        tagline: "Fresh gajra for your mandir",
        image: "/assets/attar/sgc-x-at-mogra-1.webp",
        layers: [
          { label: "Smell", value: "Fresh mogra" },
          { label: "Offer it at", value: "Evening aarti" },
          { label: "Stays", value: "4 to 6 hours" },
        ],
      },
      tag: "“mogra smells nice”",
      href: "https://sadhna.co/products/jasmine-pooja-attar-spray",
      reviewsLabel: "40+ reviews",
      ratingAriaLabel: "★ 40+ reviews of Mogra",
      packSummaryLabel: "1,000+ sprays",
      packSummaryStrike: 649,
      variants: [
        {
          id: "49988014899485",
          label: "100 ml",
          quantity: 100,
          price: 499,
          compareAtPrice: 649,
          pricePerUnit: "₹0.50 a spray",
          description: "Fresh gajra\nfor your mandir",
          freeNote: "An offering to God",
          tooltipTitle: "100 ml",
          whySummary:
            "2 sprays to turn your home into a temple. That is under ₹1 each time.",
          href: "https://sadhna.co/products/jasmine-pooja-attar-spray",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "Kasturi",
      filterFlags: "pcrk",
      finderTokens: { w: "pc", t: "ae", s: "k" },
      image: "/assets/attar/sgc-x-at-kasturi-1.webp",
      imageAlt: "Kasturi",
      secondSlideLabel: "Notes",
      notesOverlay: {
        tagline: "Warm musk for pooja time",
        image: "/assets/attar/sgc-x-at-kasturi-1.webp",
        layers: [
          { label: "Smell", value: "Warm musk" },
          { label: "Offer it at", value: "Quiet pooja" },
          { label: "Stays", value: "4 to 6 hours" },
        ],
      },
      tag: "“too soothing to soul”",
      href: "https://sadhna.co/products/kasturi-attar",
      reviewsLabel: "30+ reviews",
      ratingAriaLabel: "★ 30+ reviews of Kasturi",
      packSummaryLabel: "1,000+ sprays",
      packSummaryStrike: 649,
      variants: [
        {
          id: "49988014965021",
          label: "100 ml",
          quantity: 100,
          price: 499,
          compareAtPrice: 649,
          pricePerUnit: "₹0.50 a spray",
          description: "Warm musk\nfor pooja time",
          freeNote: "An offering to God",
          tooltipTitle: "100 ml",
          whySummary:
            "2 sprays to turn your home into a temple. That is under ₹1 each time.",
          href: "https://sadhna.co/products/kasturi-attar",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "Gulaab",
      filterFlags: "pre",
      finderTokens: { w: "p", t: "ae", s: "e" },
      image: "/assets/attar/sgc-x-at-rose-1.webp",
      imageAlt: "Gulaab",
      secondSlideLabel: "Notes",
      notesOverlay: {
        tagline: "Sweet rose for pooja time",
        image: "/assets/attar/sgc-x-at-rose-1.webp",
        layers: [
          { label: "Smell", value: "Sweet rose" },
          { label: "Offer it at", value: "Daily aarti" },
          { label: "Stays", value: "4 to 6 hours" },
        ],
      },
      tag: "“Perfect pooja essential”",
      href: "https://sadhna.co/products/rose-attar-spray",
      reviewsLabel: "30+ reviews",
      ratingAriaLabel: "★ 30+ reviews of Gulaab",
      packSummaryLabel: "1,000+ sprays",
      packSummaryStrike: 649,
      variants: [
        {
          id: "49988015587613",
          label: "100 ml",
          quantity: 100,
          price: 499,
          compareAtPrice: 649,
          pricePerUnit: "₹0.50 a spray",
          description: "Sweet rose\nfor pooja time",
          freeNote: "An offering to God",
          tooltipTitle: "100 ml",
          whySummary:
            "2 sprays to turn your home into a temple. That is under ₹1 each time.",
          href: "https://sadhna.co/products/rose-attar-spray",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "Kewda",
      filterFlags: "cre",
      finderTokens: { w: "c", t: "ae", s: "e" },
      image: "/assets/attar/sgc-x-at-kewda-1.webp",
      imageAlt: "Kewda",
      secondSlideLabel: "Notes",
      notesOverlay: {
        tagline: "Sweet kewda for a calm mandir",
        image: "/assets/attar/sgc-x-at-kewda-1.webp",
        layers: [
          { label: "Smell", value: "Sweet kewda" },
          { label: "Offer it at", value: "A calm mandir" },
          { label: "Stays", value: "4 to 6 hours" },
        ],
      },
      tag: "“mild and relaxing”",
      href: "https://sadhna.co/products/kewda-attar-spray",
      reviewsLabel: "30+ reviews",
      ratingAriaLabel: "★ 30+ reviews of Kewda",
      packSummaryLabel: "1,000+ sprays",
      packSummaryStrike: 649,
      variants: [
        {
          id: "49988015128861",
          label: "100 ml",
          quantity: 100,
          price: 499,
          compareAtPrice: 649,
          pricePerUnit: "₹0.50 a spray",
          description: "Sweet kewda\nfor a calm mandir",
          freeNote: "An offering to God",
          tooltipTitle: "100 ml",
          whySummary:
            "2 sprays to turn your home into a temple. That is under ₹1 each time.",
          href: "https://sadhna.co/products/kewda-attar-spray",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "Rajnigandha",
      filterFlags: "e",
      finderTokens: { w: "c", t: "ae", s: "e" },
      image: "/assets/attar/sgc-x-at-raj-1.webp",
      imageAlt: "Rajnigandha",
      secondSlideLabel: "Notes",
      notesOverlay: {
        tagline: "White flowers for the pooja room",
        image: "/assets/attar/sgc-x-at-raj-1.webp",
        layers: [
          { label: "Smell", value: "Rajnigandha" },
          { label: "Offer it at", value: "Evening pooja" },
          { label: "Stays", value: "4 to 6 hours" },
        ],
      },
      tag: "“Heavenly fragrance”",
      href: "https://sadhna.co/products/rajnigandha-attar-spray",
      reviewsLabel: "30+ reviews",
      ratingAriaLabel: "★ 30+ reviews of Rajnigandha",
      packSummaryLabel: "1,000+ sprays",
      packSummaryStrike: 649,
      variants: [
        {
          id: "49988015554845",
          label: "100 ml",
          quantity: 100,
          price: 499,
          compareAtPrice: 649,
          pricePerUnit: "₹0.50 a spray",
          description: "White flowers\nfor the pooja room",
          freeNote: "An offering to God",
          tooltipTitle: "100 ml",
          whySummary:
            "2 sprays to turn your home into a temple. That is under ₹1 each time.",
          href: "https://sadhna.co/products/rajnigandha-attar-spray",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "4 sprays",
      filterFlags: "b",
      finderTokens: { w: "pg", t: "ae", s: "abek" },
      image: "/assets/attar/sgc-x-at-four-1.webp",
      imageAlt: "4 sprays",
      secondSlideLabel: "Notes",
      notesOverlay: {
        tagline: "Four scents, 100 ml of each",
        image: "/assets/attar/sgc-x-at-four-1.webp",
        layers: [
          {
            label: "Inside",
            value: "Chandan, Kewda, Kasturi, Rajnigandha",
          },
        ],
      },
      tag: "“A perfect gift”",
      href: "https://sadhna.co/products/attar-spray-combo-pack-400-ml",
      reviewsLabel: "20+ reviews",
      ratingAriaLabel: "★ 20+ reviews of 4 sprays",
      packSummaryLabel: "4,000+ sprays",
      packSummaryStrike: 1996,
      variants: [
        {
          id: "49988012998941",
          label: "400 ml",
          quantity: 400,
          price: 1299,
          compareAtPrice: 1996,
          pricePerUnit: "₹0.32 a spray",
          description: "Four scents,\n100 ml of each",
          freeNote: "An offering to God",
          tooltipTitle: "400 ml",
          whySummary: "4 bottles of 100 ml. Each bottle has 1,000+ sprays.",
          href: "https://sadhna.co/products/attar-spray-combo-pack-400-ml",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "All 6 sprays",
      filterFlags: "b",
      finderTokens: { w: "pcg", t: "ae", s: "abek" },
      image: "/assets/attar/sgc-x-at-six-1.webp",
      imageAlt: "All 6 sprays",
      secondSlideLabel: "Notes",
      notesOverlay: {
        tagline: "All 6 scents, 100 ml of each",
        image: "/assets/attar/sgc-x-at-six-1.webp",
        layers: [
          {
            label: "Inside",
            value: "Chandan, Mogra, Kasturi, Gulaab, Kewda, Rajnigandha",
          },
        ],
      },
      tag: "“taking it again”",
      href: "https://sadhna.co/products/all-attar-spray-pack",
      reviewsLabel: "20+ reviews",
      ratingAriaLabel: "★ 20+ reviews of All 6 sprays",
      packSummaryLabel: "6,000+ sprays",
      packSummaryStrike: 2994,
      variants: [
        {
          id: "49988012966173",
          label: "600 ml",
          quantity: 600,
          price: 1599,
          compareAtPrice: 2994,
          pricePerUnit: "₹0.27 a spray",
          description: "All 6 scents,\n100 ml of each",
          freeNote: "An offering to God",
          tooltipTitle: "600 ml",
          whySummary: "6 bottles of 100 ml. Each bottle has 1,000+ sprays.",
          href: "https://sadhna.co/products/all-attar-spray-pack",
          defaultSelected: true,
        },
      ],
    },
  ],
  finder: {
    heading: "Need help choosing?",
    groups: [
      {
        key: "s",
        heading: "Which smell do you love?",
        kind: "tiles",
        options: [
          {
            value: "a",
            label: "Chandan",
            image: "/assets/attar/sgc-x-at-chandan-1.webp",
          },
          {
            value: "e",
            label: "Flowers",
            image: "/assets/attar/sgc-x-at-rose-1.webp",
          },
          {
            value: "k",
            label: "Musk",
            image: "/assets/attar/sgc-x-at-kasturi-1.webp",
          },
          {
            value: "b",
            label: "Not sure",
            image: "/assets/attar/sgc-x-at-six-1.webp",
          },
        ],
      },
      {
        key: "w",
        heading: "What is it for?",
        kind: "pills",
        options: [
          { value: "p", label: "Daily pooja" },
          { value: "c", label: "Calm home" },
          { value: "g", label: "Gift" },
        ],
      },
    ],
  },
  gallery: {
    heading: "In homes like yours",
    items: [
      {
        image: "/assets/attar/sgc-hv-fat3.webp",
        alt: "Neeraj, customer photo",
        stars: "★★★★★",
        quote: "I have purchased 3 times.",
        author: "Neeraj",
      },
      {
        image: "/assets/attar/sgc-hv-fat8.webp",
        alt: "Kapil, customer photo",
        stars: "★★★★★",
        quote: "Amazing",
        author: "Kapil",
      },
      {
        image: "/assets/attar/sgc-hv-fat0.webp",
        alt: "Ravinder, customer photo",
        stars: "★★★★★",
        quote: "A very nice products.",
        author: "Ravinder",
      },
      {
        image: "/assets/attar/sgc-hv-fat10.webp",
        alt: "Shilpa, customer photo",
        stars: "★★★★★",
        quote: "All the fragrances are too good",
        author: "Shilpa",
      },
      {
        image: "/assets/attar/sgc-hv-fat13.webp",
        alt: "Kapil, customer photo",
        stars: "★★★★★",
        quote: "Great experience",
        author: "Kapil",
      },
    ],
  },
  reviews: {
    heading: "What buyers say",
    categories: [
      "Chandan",
      "Mogra",
      "Kasturi",
      "Gulaab",
      "Kewda",
      "Rajnigandha",
      "All 6 sprays",
      "4 sprays",
    ],
    items: [
      {
        author: "Kapil",
        quote: "Amazing",
        photo: "/assets/attar/sgc-hv-fat8.webp",
        productName: "Chandan",
      },
      {
        author: "Shilpa",
        quote: "Chandan spray is also very soothing",
        photo: "/assets/attar/sgc-hv-fat10.webp",
        productName: "Chandan",
      },
      {
        author: "Lookz",
        quote: "Fully satisfied",
        photo: "/assets/attar/sgc-hv-fat11.webp",
        productName: "Chandan",
      },
      {
        author: "Krishna",
        quote: "It helps elevating my pooja experience.",
        productName: "Chandan",
      },
      {
        author: "Preeti",
        quote: "The fragrance of this spray is calming and pure.",
        productName: "Chandan",
      },
      {
        author: "Jay",
        quote: "Product is good. Pure smell. I will order again.",
        productName: "Chandan",
      },
      {
        author: "Vijyant",
        quote: "beautiful smell like chandan and good for house use",
        productName: "Chandan",
      },
      {
        author: "A.P.Singh",
        quote: "It is great and the fragrance remains for quite long time",
        productName: "Chandan",
      },
      {
        author: "Ranjeet",
        quote: "Very awesome",
        photo: "/assets/attar/sgc-hv-fat4.webp",
        productName: "Mogra",
      },
      {
        author: "Aman",
        quote: "Good product awesome. really mogra smells nice",
        productName: "Mogra",
      },
      {
        author: "Abhijit",
        quote: "Mogra smell is very nice and long lasting",
        productName: "Mogra",
      },
      {
        author: "Sourav",
        quote: "Excellent product... Touch of divine",
        productName: "Mogra",
      },
      {
        author: "Ravinder",
        quote: "A very nice products.",
        photo: "/assets/attar/sgc-hv-fat0.webp",
        productName: "Kasturi",
      },
      {
        author: "Madhuri",
        quote: "the alcohol free spray bottles are amazing",
        photo: "/assets/attar/sgc-hv-fat12.webp",
        productName: "Kasturi",
      },
      {
        author: "Parikshit",
        quote: "Nice fragrance",
        photo: "/assets/attar/sgc-hv-fat7.webp",
        productName: "Kasturi",
      },
      {
        author: "Anushka",
        quote:
          "The scent is rich and divine, perfect for creating a sacred space during pooja.",
        productName: "Kasturi",
      },
      {
        author: "Oormila",
        quote: "Love it! Am a returning customer!",
        productName: "Kasturi",
      },
      {
        author: "Sachi",
        quote:
          "Attar spray had a lingering fragrance that was subtle and very good. Loved it.",
        productName: "Kasturi",
      },
      {
        author: "Hareesh",
        quote: "Perfect pooja essential item",
        productName: "Gulaab",
      },
      {
        author: "Rinku",
        quote:
          "happy wih this attar really good rosy fragrance this is really premium product",
        productName: "Gulaab",
      },
      {
        author: "Neha",
        quote:
          "Very nice n soothing fragrance and last for long.. liked it very much.",
        productName: "Gulaab",
      },
      {
        author: "Ravinder",
        quote: "Very excellent product and quality.",
        photo: "/assets/attar/sgc-hv-fat1.webp",
        productName: "Kewda",
      },
      {
        author: "Manasa",
        quote: "The fragrance is mild and relaxing.",
        productName: "Kewda",
      },
      {
        author: "Deepak",
        quote: "This attar spray smells really good. Easy to use. Liked it",
        productName: "Kewda",
      },
      {
        author: "Awadwsh",
        quote: "As expected. Has a great smell and feels comfort",
        productName: "Kewda",
      },
      {
        author: "himanshi",
        quote: "Heavenly fragrance so happy with my purchase",
        productName: "Rajnigandha",
      },
      {
        author: "Sandeep",
        quote:
          "Very good quality and awesome fragrance of real flowers I loved it.",
        productName: "Rajnigandha",
      },
      {
        author: "Yogesh",
        quote: "Khushbu bahut acchi h",
        productName: "Rajnigandha",
      },
      {
        author: "Kapil",
        quote: "Great experience",
        photo: "/assets/attar/sgc-hv-fat13.webp",
        productName: "All 6 sprays",
      },
      {
        author: "Minku",
        quote: "these are unique products",
        photo: "/assets/attar/sgc-hv-fat9.webp",
        productName: "All 6 sprays",
      },
      {
        author: "Nidhi",
        quote:
          "Totally worth money and amazing fragrance loved it.go for it guys..",
        productName: "All 6 sprays",
      },
      {
        author: "Lavanya",
        quote: "Fragnance is very very awesome all 6 thanks sadhna.co",
        productName: "All 6 sprays",
      },
      {
        author: "Neeraj",
        quote: "I have purchased 3 times.",
        photo: "/assets/attar/sgc-hv-fat3.webp",
        productName: "4 sprays",
      },
    ],
  },
  faqs: {
    heading: "Good to know first",
    items: [
      {
        question: "Why is it ₹499?",
        answer:
          "1 bottle = 1,000+ sprays. 2 sprays each time = 500+ times. Under ₹1 each time.",
        defaultOpen: true,
      },
      {
        question: "Can I use it on skin or clothes?",
        answer:
          "No. This spray is for God, not for your body. To wear a scent, see our body perfume.",
      },
      {
        question: "How do I use it?",
        answer:
          "Clean the mandir. Spray 2 times near the murti. Offer it as you pray.",
      },
      {
        question: "Is it a room freshener?",
        answer: "It is made for pooja. Spray it near the mandir.",
      },
      {
        question: "How long does it stay?",
        answer: "About 4 to 6 hours. It is strongest near the mandir.",
      },
      {
        question: "When will it come?",
        answer: "Ships in 24 hours. Delivered in 3–4 days.",
      },
      {
        question: "What if it comes broken or wrong?",
        answer:
          "Send us a photo or video within 24 hours. We will change a broken, wrong or missing item. We can't take back an opened pack.",
      },
      {
        question: "How can I pay?",
        answer:
          "Pay by UPI, card or cash. Pay online: free delivery. Cash on delivery: ₹50 extra.",
      },
      {
        question: "What is Pooja Attar Spray?",
        answer:
          "It is a spray for your mandir and pooja. It has no alcohol. It is made with Ganga Jal and rose water.",
      },
      {
        question: "Which are the best attar spray brands in India for Pooja?",
        answer:
          "Sadhna.co is one. Our pooja attar sprays come in 6 scents: Chandan, Mogra, Kasturi, Gulaab, Kewda and Rajnigandha.",
      },
      {
        question: "How long does attar spray last?",
        answer: "About 4 to 6 hours. It is strongest near the mandir.",
      },
      {
        question:
          "Can attar spray be used for pooja ceremonies and spiritual practices?",
        answer:
          "Yes. It is made for pooja. Spray 2 times near the murti and offer it as you pray. Do not use it on skin or clothes.",
      },
    ],
  },
  stickyBar: {
    idleTitle: "All 6 sprays ₹1,599",
    idleSubtitle: "6,000+ sprays · 100 ml each",
    idleCtaLabel: "Add all 6 sprays",
    idleTargetProductName: "All 6 sprays",
  },
  upsellCta: {
    label: "Add all 6 sprays for ₹1,599",
    targetProductName: "All 6 sprays",
  },
};
