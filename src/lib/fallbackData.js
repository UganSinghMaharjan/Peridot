// Shown when the backend is not configured or cannot be reached,
// so the site never goes blank. Mirrors the starting data in supabase/schema.sql.

const packagingNote =
  "Every order comes packed safely in a handmade gift box with a free 2ml sample spray. You can try the small sample first. If you don't love it, you can return the unopened full bottle within 7 days for a full refund. We ship worldwide for free.";

const sharedImages = {
  detailImg1: "/images/products/detail1.jpg",
  detailImg2: "/images/products/detail2.jpg",
  thumbTop: "/images/products/detail4.jpg",
  thumbBottom: "/images/products/detail5.jpg",
};

export const fallbackProducts = [
  {
    slug: "manaslu",
    name: "Manaslu",
    tagline: "A Scent of Quiet Strength.",
    subtitle: "Fresh Alpine Extrait de Parfum",
    vibeNotes: "Fresh • Fruity • Smoky • Woody",
    desc1:
      "Opens with a vibrant burst of fresh citrus and juicy fruits, unfolding into a smooth aromatic heart before settling into a sophisticated base of smoky woods, musk, and warmth.",
    desc2:
      "A fragrance that moves from freshness to depth, capturing a sense of quiet strength and refined presence.",
    desc3: "Fresh in its opening. Deep at its core. Grounded in its finish.",
    bottleNote:
      "The bottle is made from heavy frosted Italian glass that looks and feels like mountain ice. The metal cap is shaped like the snowy peak of Mount Manaslu.",
    packagingNote,
    topNotes: "Bergamot, Pineapple, Blackcurrant, Apple",
    heartNotes: "Birch, Jasmine, Rose",
    baseNotes: "Musk, Oakmoss, Amber, Woods",
    heritageNote: "INSPIRED BY MOUNT MANASLU (8,163M)",
    mainImg: "/images/products/manaslu.jpg",
    ...sharedImages,
    sortOrder: 1,
    isVisible: true,
  },
  {
    slug: "mayur",
    name: "Mayur",
    tagline: "A Scent of Expression.",
    subtitle: "Regal Floral Extrait de Parfum",
    vibeNotes: "Floral • Fresh • Sensual • Amber",
    desc1:
      "An intoxicating blend capturing the vibrant spirit of the Himalayan peacock. Unfolds with radiant exotic florals and dewy citrus, leading to a magnetic and velvety heart.",
    desc2:
      "A fragrance created for bold confidence and artistic charisma, dancing between delicate floral sweetness and rich sensual warmth.",
    desc3:
      "Luminous in its opening. Graceful at its core. Unforgettable in its trail.",
    bottleNote:
      "Crafted with an iridescent dark finish reflecting the royal feathers of the Mayur. The gold-accented cap echoes timeless Nepali craftsmanship.",
    packagingNote,
    topNotes: "Mandarin, Neroli, Pink Pepper",
    heartNotes: "Peacock Orchid, Jasmine Sambac, Iris",
    baseNotes: "Golden Amber, Sandalwood, Cashmeran, Vanilla",
    heritageNote: "INSPIRED BY THE SACRED PEACOCK OF NEPAL",
    mainImg: "/images/products/mayur.jpg",
    ...sharedImages,
    sortOrder: 2,
    isVisible: true,
  },
  {
    slug: "durbar",
    name: "Durbar",
    tagline: "The Scent of Heritage & Embers.",
    subtitle: "Royal Heritage Extrait de Parfum",
    vibeNotes: "Spicy • Leathery • Smoky • Regal",
    desc1:
      "Evoking ancient royal courtyards, sacred cedarwood carvings, and lingering festival embers. Rich spices and aged resin command a majestic presence.",
    desc2:
      "A fragrance that honors nobility and heritage, wrapping you in the distinguished aura of vintage leather, sacred woods, and golden saffron.",
    desc3: "Commanding in its opening. Noble at its core. Timeless in its wake.",
    bottleNote:
      "Housed in our signature architectural bottle inspired by the pagoda silhouettes of Kathmandu Valley courtyards, topped with an antique bronze cap.",
    packagingNote,
    topNotes: "Saffron, Cardamom, Bergamot",
    heartNotes: "Cedarwood, Oud, Incense, Leather",
    baseNotes: "Amber, Vetiver, Smoked Tobacco, Patchouli",
    heritageNote: "INSPIRED BY ANCIENT ROYAL SQUARES OF NEPAL",
    mainImg: "/images/products/durbar.jpg",
    ...sharedImages,
    sortOrder: 3,
    isVisible: true,
  },
];

export const fallbackSettings = {
  whatsappNumber: "9779708050674",
  email: "peridotbylwe.work@gmail.com",
  instagramUrl: "https://www.instagram.com/peridot.np/",
  facebookUrl: "https://www.facebook.com/peridotbylwe",
  tiktokUrl: "https://www.tiktok.com/@peridot.np",
  locationTitle: "Lalitpur, Nepal",
  address: "Pulchowk, Lalitpur, Kathmandu Valley, Nepal",
  hours: "Sunday – Friday: 10:00 AM – 7:00 PM NPT",
};
