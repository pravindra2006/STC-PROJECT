import type { SgcCollectionConfig } from "@/features/sgc-collection";

export const HAVAN_COLLECTION_CONFIG: SgcCollectionConfig = {
  hero: {
    eyebrow: "Havan Cups",
    lineMain: "Quick little havan",
    lineEm: "for your home",
  },
  filters: [
    { key: "", label: "All" },
    { key: "p", label: "Daily pooja" },
    { key: "c", label: "Calm home" },
    { key: "t", label: "First time" },
  ],
  marqueeItems: [
    "Free shipping when you pay online",
    "Cash on delivery ₹50 extra",
    "Watch out for fake websites. Our only website is Sadhna.co",
  ],
  marqueeAfterIndex: 1,
  bannerAfterIndex: 3,
  banner: {
    title: "7 things for ₹1,299",
    description:
      "20 Chandan + 20 Guggal + 20 Loban cups. 3 stands. A free Nagchampa pack.",
    compareAtPrice: "₹1,499",
    price: "₹1,299",
    unitPrice: "₹21.65 a cup",
    ctaLabel: "Add all 3 boxes",
    targetProductName: "All 3 boxes",
    targetVariantQuantity: 60,
  },
  products: [
    {
      name: "Chandan",
      filterFlags: "pct",
      finderTokens: { w: "pc", t: "ae", s: "c" },
      image: "/assets/havan/sgc-x-hv-chandan-1.webp",
      imageAlt: "Chandan",
      secondSlideImage: "/assets/havan/sgc-hv-stand.webp",
      secondSlideAlt: "Ceramic havan cup holder",
      secondSlideLabel: "Stand",
      tag: "“smells divine”",
      href: "https://sadhna.co/products/sandalwood-havan-cup",
      reviewsLabel: "160+ reviews",
      ratingAriaLabel: "★ 160+ reviews of Chandan",
      packSummaryLabel: "20 cups",
      packSummaryStrike: 799,
      variants: [
        {
          id: "49988015784221",
          label: "20 cups",
          quantity: 20,
          price: 599,
          compareAtPrice: 799,
          pricePerUnit: "₹29.95 a cup",
          description: "Soft sandalwood\nfor every morning",
          freeNote: "With a free ceramic stand",
          tooltipTitle: "20 cups",
          whySummary:
            "20 cups and a free ceramic stand. One cup is one small havan.",
          href: "https://sadhna.co/products/sandalwood-havan-cup",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "Guggal",
      filterFlags: "pg",
      finderTokens: { w: "p", t: "ae", s: "g" },
      image: "/assets/havan/sgc-x-hv-guggal-1.webp",
      imageAlt: "Guggal",
      secondSlideImage: "/assets/havan/sgc-hv-stand.webp",
      secondSlideAlt: "Ceramic havan cup holder",
      secondSlideLabel: "Stand",
      tag: "“Smell is so good”",
      href: "/products/guggal-havan-cup",
      reviewsLabel: "140+ reviews",
      ratingAriaLabel: "★ 140+ reviews of Guggal",
      packSummaryLabel: "20 cups",
      packSummaryStrike: 799,
      variants: [
        {
          id: "49988014047517",
          label: "20 cups",
          quantity: 20,
          price: 599,
          compareAtPrice: 799,
          pricePerUnit: "₹29.95 a cup",
          description: "Deep, earthy guggal\nfor pooja days",
          freeNote: "With a free ceramic stand",
          tooltipTitle: "20 cups",
          whySummary:
            "20 cups and a free ceramic stand. One cup is one small havan.",
          href: "/products/guggal-havan-cup",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "Loban",
      filterFlags: "cl",
      finderTokens: { w: "c", t: "ae", s: "l" },
      image: "/assets/havan/sgc-x-hv-loban-1.webp",
      imageAlt: "Loban",
      secondSlideImage: "/assets/havan/sgc-hv-stand.webp",
      secondSlideAlt: "Ceramic havan cup holder",
      secondSlideLabel: "Stand",
      tag: "“so magical”",
      href: "https://sadhna.co/products/loban-havan-cup",
      reviewsLabel: "130+ reviews",
      ratingAriaLabel: "★ 130+ reviews of Loban",
      packSummaryLabel: "20 cups",
      packSummaryStrike: 799,
      variants: [
        {
          id: "49988015194397",
          label: "20 cups",
          quantity: 20,
          price: 599,
          compareAtPrice: 799,
          pricePerUnit: "₹29.95 a cup",
          description: "Warm loban\nfor calm evenings",
          freeNote: "With a free ceramic stand",
          tooltipTitle: "20 cups",
          whySummary:
            "20 cups and a free ceramic stand. One cup is one small havan.",
          href: "https://sadhna.co/products/loban-havan-cup",
          defaultSelected: true,
        },
      ],
    },
    {
      name: "All 3 boxes",
      filterFlags: "ptcglm",
      finderTokens: { w: "pcx", t: "ae", s: "cglm" },
      image: "/assets/havan/sgc-x-cup-combo-1.webp",
      imageAlt: "All 3 boxes",
      secondSlideImage: "/assets/havan/sgc-hv-stand.webp",
      secondSlideAlt: "Ceramic havan cup holder",
      secondSlideLabel: "Stand",
      tag: "“feels so positive”",
      href: "https://sadhna.co/products/havan-cup-combo-pack",
      reviewsLabel: "160+ reviews",
      ratingAriaLabel: "★ 160+ reviews of All 3 boxes",
      variants: [
        {
          id: "68087171252509",
          label: "30 cups",
          quantity: 30,
          price: 799,
          pricePerUnit: "₹26.63 a cup",
          description: "10 Chandan, 10 Guggal,\n10 Loban",
          freeNote: "3 free ceramic stands",
          tooltipTitle: "30 cups",
          whySummary: "Three boxes of 10, each with its own stand.",
          href: "https://sadhna.co/products/3-in-1-havan-cups-combo-30-cups-chandan-lobaan-guggal",
        },
        {
          id: "49988015456541",
          label: "60 cups",
          quantity: 60,
          price: 1299,
          compareAtPrice: 1499,
          pricePerUnit: "₹21.65 a cup",
          description: "20 Chandan, 20 Guggal,\n20 Loban",
          freeNote: "3 stands + free pack",
          tooltipTitle: "60 cups",
          whySummary:
            "Three boxes of 20, each with its own stand. Plus a free Nagchampa pack. 7 things in all.",
          href: "https://sadhna.co/products/havan-cup-combo-pack",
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
            value: "c",
            label: "Chandan",
            image: "/assets/havan/sgc-x-hv-chandan-1.webp",
          },
          {
            value: "g",
            label: "Guggal",
            image: "/assets/havan/sgc-x-hv-guggal-1.webp",
          },
          {
            value: "l",
            label: "Loban",
            image: "/assets/havan/sgc-x-hv-loban-1.webp",
          },
          {
            value: "m",
            label: "Not sure",
            image: "/assets/havan/sgc-x-cup-combo-1.webp",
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
          { value: "x", label: "First time" },
        ],
      },
    ],
  },
  gallery: {
    heading: "In homes like yours",
    items: [
      {
        image: "/assets/havan/sgc-hv-r12.webp",
        alt: "Suchita with Sadhna havan cups",
        stars: "★★★★★",
        quote: "I love the cute havan cup holder.",
        author: "Suchita",
      },
      {
        image: "/assets/havan/sgc-hv-r67.webp",
        alt: "Rahul with Sadhna havan cups",
        stars: "★★★★★",
        quote: "What a fantastic and poweful frangance.",
        author: "Rahul",
      },
      {
        image: "/assets/havan/sgc-hv-r25.webp",
        alt: "Madhuri with Sadhna havan cups",
        stars: "★★★★★",
        quote: "This is my second purchase from Sadhna.",
        author: "Madhuri",
      },
      {
        image: "/assets/havan/sgc-hv-r18.webp",
        alt: "Anindya with Sadhna havan cups",
        stars: "★★★★★",
        quote: "The fragrance is absolutely divine",
        author: "Anindya",
      },
      {
        image: "/assets/havan/sgc-hv-r79.webp",
        alt: "Shashi with Sadhna havan cups",
        stars: "★★★★★",
        quote: "Hawan cups and stand together is a nice combination.",
        author: "Shashi",
      },
      {
        image: "/assets/havan/sgc-hv-r71.webp",
        alt: "Badrinath with Sadhna havan cups",
        stars: "★★★★★",
        quote: "Fragrance is awesome and packaging is really good with cup holders",
        author: "Badrinath",
      },
      {
        image: "/assets/havan/sgc-hv-r86.webp",
        alt: "Sampada with Sadhna havan cups",
        stars: "★★★★★",
        quote: "The best i have ever bought !!",
        author: "Sampada",
      },
      {
        image: "/assets/havan/sgc-hv-r35.webp",
        alt: "Preeti with Sadhna havan cups",
        stars: "★★★★★",
        quote: "It’s too good for meditation and prayer.",
        author: "Preeti",
      },
      {
        image: "/assets/havan/sgc-hv-r20.webp",
        alt: "Preeti with Sadhna havan cups",
        stars: "★★★★★",
        quote: "its fragrance is very nice i really loved it",
        author: "Preeti",
      },
      {
        image: "/assets/havan/sgc-hv-r83.webp",
        alt: "Arpan with Sadhna havan cups",
        stars: "★★★★★",
        quote: "Awesome fragrance. Amazing",
        author: "Arpan",
      },
      {
        image: "/assets/havan/sgc-hv-r91.webp",
        alt: "Geeta with Sadhna havan cups",
        stars: "★★★★★",
        quote: "Liked it very much. Keep doing good job.",
        author: "Geeta",
      },
      {
        image: "/assets/havan/sgc-hv-r42.webp",
        alt: "Bhaskar with Sadhna havan cups",
        stars: "★★★★★",
        quote: "No comments! I am speechless",
        author: "Bhaskar",
      },
      {
        image: "/assets/havan/sgc-hv-r30.webp",
        alt: "Diwan with Sadhna havan cups",
        stars: "★★★★★",
        quote: "Product are good and satisfying.",
        author: "Diwan",
      },
      {
        image: "/assets/havan/sgc-hv-r60.webp",
        alt: "Nilesh with Sadhna havan cups",
        stars: "★★★★★",
        quote: "Rejuvenate our mind and soul.",
        author: "Nilesh",
      },
      {
        image: "/assets/havan/sgc-hv-r92.webp",
        alt: "Kailash with Sadhna havan cups",
        stars: "★★★★★",
        quote: "Good product. Greatly satisfied.",
        author: "Kailash",
      },
      {
        image: "/assets/havan/sgc-hv-r73.webp",
        alt: "Sinduja with Sadhna havan cups",
        stars: "★★★★★",
        quote: "Nice aroma",
        author: "Sinduja",
      },
      {
        image: "/assets/havan/sgc-hv-r76.webp",
        alt: "Kangana with Sadhna havan cups",
        stars: "★★★★★",
        quote: "Loved the purity it brings",
        author: "Kangana",
      },
    ],
  },
  comparison: {
    heading: "One havan a day",
    left: {
      price: "₹29.95",
      lines: ["1 box of 20", "20 days"],
    },
    right: {
      price: "₹21.65",
      lines: ["3 boxes, 60 cups", "60 days"],
    },
  },
  reviews: {
    heading: "What buyers say",
    categories: ["Chandan", "Guggal", "Loban", "All 3 boxes"],
    items: [
      {
        author: "Geeta",
        quote: "It’s extremely sophisticatedly packed. Liked it very much.",
        photo: "/assets/havan/sgc-hv-r91.webp",
        productName: "Chandan",
      },
      {
        author: "Badrinath",
        quote: "Fragrance is awesome and packaging is really good with cup holders",
        photo: "/assets/havan/sgc-hv-r71.webp",
        productName: "Chandan",
      },
      {
        author: "Suchita",
        quote: "I love the cute havan cup holder.",
        photo: "/assets/havan/sgc-hv-r12.webp",
        productName: "Chandan",
      },
      {
        author: "Kailash",
        quote: "Good product. Greatly satisfied.",
        photo: "/assets/havan/sgc-hv-r92.webp",
        productName: "Chandan",
      },
      {
        author: "Sampada",
        quote: "The best i have ever bought !!",
        photo: "/assets/havan/sgc-hv-r86.webp",
        productName: "Chandan",
      },
      {
        author: "Seema",
        quote: "Very nice and smells divine",
        productName: "Chandan",
      },
      {
        author: "Sandeep",
        quote: "Fragrance is very good. It gives a calming effect.",
        productName: "Chandan",
      },
      {
        author: "Ankita",
        quote: "These havan cups are really good. Pleasant fragrance.. Good for everyday use",
        productName: "Chandan",
      },
      {
        author: "Soni",
        quote: "Excellent.. want to order it again. Thanks",
        productName: "Chandan",
      },
      {
        author: "Neetu",
        quote: "Quality wise too good and fragment amazing also packing very nice.",
        productName: "Chandan",
      },
      {
        author: "Rajalekshmi",
        quote: "It has a Devine and relaxing fragrance....",
        productName: "Chandan",
      },
      {
        author: "Himanshu",
        quote: "It is a really good product - value for money !",
        productName: "Guggal",
      },
      {
        author: "Sachin",
        quote: "I tried this cup havan for very 1st time and i loved it.",
        productName: "Guggal",
      },
      {
        author: "Jayapradha",
        quote: "Very good entire family is happy. It gives bsolute Devine feel",
        productName: "Guggal",
      },
      {
        author: "Shallu",
        quote: "I feel the authenticity of product. Fragrance is awesome.",
        productName: "Guggal",
      },
      {
        author: "Shashi",
        quote: "Hawan cups and stand together is a nice combination.",
        productName: "Guggal",
      },
      {
        author: "Ashutosh",
        quote: "Excellent initiative and wonderful havenly fragrance",
        productName: "Guggal",
      },
      {
        author: "Anil",
        quote: "Fragnance and impact is very nice.",
        productName: "Guggal",
      },
      {
        author: "Madhuri",
        quote: "This is my second purchase from Sadhna.",
        photo: "/assets/havan/sgc-hv-r25.webp",
        productName: "Loban",
      },
      {
        author: "Aprana",
        quote: "The nice loban smell spread around entire home and stays for long duration.",
        productName: "Loban",
      },
      {
        author: "Snita",
        quote: "The smell fills the atmosphere and it so magical and soothing.",
        productName: "Loban",
      },
      {
        author: "RJ",
        quote: "M very happy with the purchase , perfect for pooja at home",
        productName: "Loban",
      },
      {
        author: "Deepti",
        quote: "Delicate fragrance... So soothing",
        productName: "Loban",
      },
      {
        author: "Shalaka",
        quote: "Amazing experience. The fragrance is blissful.",
        productName: "Loban",
      },
      {
        author: "Santosh",
        quote: "Today Morning I used Havan cup I feel great experience.",
        productName: "Loban",
      },
      {
        author: "Shakti",
        quote: "Nature surround near me with good smell.",
        productName: "Loban",
      },
      {
        author: "Rahul",
        quote: "My neighbor take one packet from me.",
        photo: "/assets/havan/sgc-hv-r67.webp",
        productName: "All 3 boxes",
      },
      {
        author: "Geetu",
        quote: "When we burn this havan cup it feels so positive",
        productName: "All 3 boxes",
      },
      {
        author: "Sunil",
        quote: "Very soothing, ceramic holder is also very practical.",
        productName: "All 3 boxes",
      },
      {
        author: "Rajeev",
        quote:
          "I’m a regular buyer of Sadhna products and it fulfils my daily puja needs and I’m satisfied",
        productName: "All 3 boxes",
      },
      {
        author: "Girisha",
        quote:
          "First time ordering and great experience. Amazing scents. Will definitely order again!!",
        productName: "All 3 boxes",
      },
      {
        author: "Neha",
        quote: "Want this havan cups combo again kindly restock it",
        productName: "All 3 boxes",
      },
      {
        author: "Anoop",
        quote: "Nice products..worth using",
        productName: "All 3 boxes",
      },
    ],
  },
  faqs: {
    heading: "Good to know first",
    items: [
      {
        question: "Why is it ₹599?",
        answer:
          "You get 20 cups and a free stand. 1 cup = ₹29.95. Real resins, sun-dried by hand. All 3 boxes: ₹21.65 a cup.",
        defaultOpen: true,
      },
      {
        question: "How will it catch fire?",
        answer:
          "Hold the flame on the top edge for 60 seconds. Do not stop early. No coal needed.",
      },
      {
        question: "How long do 20 cups last?",
        answer: "One cup a day lasts 20 days. Two a day lasts 10 days.",
      },
      {
        question: "What is inside?",
        answer:
          "Olibanum, benzoin, guggul, desi cow dung and Sadhna.co secret herbs. Sun-dried by hand.",
      },
      {
        question: "Is the stand hot?",
        answer:
          "Yes, it can get hot. Keep it on a plate or tile. Touch it only when it is cool.",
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
        question: "What are the benefits of cow dung havan cups vs regular dhoop?",
        answer:
          "A havan cup is ready to use. Light the top edge and it burns for about 20 minutes. You need no coal and no loose samagri.",
      },
      {
        question: "Which are the best havan cup brands in India?",
        answer:
          "Sadhna.co is one. Our havan cups are made by hand with desi cow dung, guggul, olibanum and herbs. Pick Chandan, Guggal or Loban.",
      },
      {
        question: "How to use sambrani havan cups for daily pooja at home?",
        answer:
          "Put the cup on its stand, on a plate or tile. Hold a flame on the top edge for 60 seconds. Let it smoke for about 20 minutes.",
      },
      {
        question: "Are ready-to-use havan cups better than loose dhoop for ceremonies?",
        answer:
          "They are easier. There is nothing to mix and no mess. Each cup burns the same way every time.",
      },
    ],
  },
  stickyBar: {
    idleTitle: "All 3 havan boxes ₹1,299",
    idleSubtitle: "+ 3 ceramic stands + free Nagchampa pack",
    idleCtaLabel: "Add all 3 boxes",
    idleTargetProductName: "All 3 boxes",
    idleTargetQuantity: 60,
  },
  upsellCta: {
    label: "Add all 3 boxes for ₹1,299",
    targetProductName: "All 3 boxes",
    targetQuantity: 60,
  },
};
