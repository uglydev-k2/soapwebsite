/** Storefront holiday theme — luxury botanical Christmas, not kitsch. */

export function isHolidayThemeActive(now = new Date()): boolean {
  const month = now.getMonth();
  const day = now.getDate();
  // Mid-November through Twelfth Night
  return (month === 10 && day >= 15) || month === 11 || (month === 0 && day <= 6);
}

export const HOLIDAY_COPY = {
  splashLine: "The Botanical Christmas Ritual",
  eyebrow: "The Botanical Christmas Ritual",
  headline: [
    { text: "Give", accent: false },
    { text: "the", accent: false },
    { text: "Gift", accent: false },
    { text: "of", accent: false },
    { text: "a", accent: false },
    { text: "Beautiful", accent: false },
    { text: "Ritual", accent: true },
  ] as const,
  heroBody:
    "Thoughtfully handcrafted botanical bath and body essentials, made for slower moments and meaningful gifting.",
  primaryCta: "Shop Holiday Gifts",
  primaryHref: "/collections/category/gift-set",
  secondaryCta: "Explore the Collection",
  secondaryHref: "/collections",
  collectionEyebrow: "Christmas Gifting",
  collectionTitle: "Wrapped for the Season",
  collectionBody:
    "Ritual sets, winter botanicals, and grounded woods — chosen from what we actually make.",
  promoLead: "Celebrate the Season of Beautiful Rituals.",
  marquee: [
    "Celebrate the Season of Beautiful Rituals",
    "Free shipping on $65+ orders",
    "Free sample every order",
    "Botanical gifts, wrapped with care",
  ],
  values: [
    "Celebrate the Season of Beautiful Rituals",
    "Paraben-Free",
    "Cruelty-Free",
    "Handcrafted",
    "Botanical Infused",
    "Small Batch",
    "Free shipping on $65+",
    "Free sample every order",
  ],
  shopCta: "Shop Gifts",
  homepageTitle: "Featured for the Season",
  homepageSubtitle: "Botanical Favourites",
  homepageDescription:
    "The same prices, scents, and stock you already shop — presented for gifting.",
  newsletterTitle: "A Little Christmas Magic, Delivered.",
  newsletterSubtitle: "Seasonal notes from the apothecary",
  newsletterBullets: [
    "Seasonal sets and winter botanicals",
    "Gift ideas before they sell out",
  ],
  scentFinderTitle: "Find Their Signature Scent",
  scentFinderEyebrow: "Scent Finder",
  journalTitle: "Stories for a Slower Season",
  journalEyebrow: "The Journal",
  subscriptionTitle: "A Ritual That Returns",
  fragranceTitle: "Scent Profiles for the Season",
  categoryTitle: "Shop the Holiday Collection",
  categoryEyebrow: "Collections",
  categoryDescription:
    "From everyday bars to gift-ready sets — botanicals chosen from the real collection.",
  storyEyebrow: "Our Story",
  footerBlurb:
    "Premium botanical bath products, handcrafted for winter rituals and holiday giving.",
  footerSignoff: "Handcrafted for the holidays",
  giftGuideEyebrow: "Christmas 2026",
  giftGuideTitle: "The Holiday Gift Guide",
  giftGuideDescription:
    "Botanical rituals for everyone on your list — warmth, not noise.",
} as const;

export const HOLIDAY_GIFT_SECTIONS = [
  {
    title: "Complete Ritual Sets",
    description:
      "Gift-ready sets from the collection — a full botanical ritual in one wrap.",
    href: "/collections/category/gift-set",
    cta: "Shop ritual sets",
  },
  {
    title: "Botanical Favourites",
    description:
      "The bars and body care we feature for everyday luxury and easy gifting.",
    href: "/collections?sort=featured",
    cta: "Shop favourites",
  },
  {
    title: "Gifts for Him",
    description:
      "Cedar, leather, and mint profiles already in the shop — grounded, not novelty.",
    href: "/collections?concern=men&sort=featured",
    cta: "Shop for him",
  },
  {
    title: "Winter Comfort",
    description:
      "Gentle formulas marked for sensitive skin, for dry December air.",
    href: "/collections?concern=sensitive&sort=featured",
    cta: "Shop gentle care",
  },
] as const;
