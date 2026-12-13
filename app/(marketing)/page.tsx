import Hero from "@/components/marketing/Hero";
import Marquee from "@/components/marketing/Marquee";
import QuickStatsBar from "@/components/marketing/QuickStatsBar";
import ValuesSection from "@/components/marketing/ValuesSection";
import CategorySection from "@/components/marketing/CategorySection";
import ProductGrid from "@/components/marketing/ProductGrid";
import ScentFinder from "@/components/marketing/ScentFinder";
import TrustPressSection from "@/components/marketing/TrustPressSection";
import JournalPreviewSection from "@/components/marketing/JournalPreviewSection";
import RitualSection from "@/components/marketing/RitualSection";
import SkinConcernSection from "@/components/marketing/SkinConcernSection";
import SubscriptionSection from "@/components/marketing/SubscriptionSection";
import FragranceMap from "@/components/marketing/FragranceMap";
import TestimonialsCarousel from "@/components/marketing/TestimonialsCarousel";
import Newsletter from "@/components/marketing/Newsletter";
import { HolidayGifting } from "@/components/marketing/HolidayGifting";
import { getProductsBySlugs } from "@/lib/products";
import { brandTitle } from "@/lib/brand";
import { buildPageMetadata, DEFAULT_SITE_DESCRIPTION } from "@/lib/seo";
import { HOLIDAY_COPY, isHolidayThemeActive } from "@/lib/holiday";

export const metadata = buildPageMetadata("/", {
  title: brandTitle(),
  description: DEFAULT_SITE_DESCRIPTION,
});

export default async function HomePage() {
  const holiday = isHolidayThemeActive();
  const ritualProducts = await getProductsBySlugs([
    "lavender-sage",
    "spearmint-eucalyptus",
    "oat-honey-comfort-bar",
    "full-ritual-gift-set",
  ]);

  return (
    <>
      <Hero />
      <Marquee />
      <HolidayGifting />
      <QuickStatsBar />
      <ValuesSection />
      <CategorySection />
      <ProductGrid
        products={ritualProducts}
        title={holiday ? HOLIDAY_COPY.homepageTitle : "Luxury Bath Rituals Start Here"}
        subtitle={holiday ? HOLIDAY_COPY.homepageSubtitle : "Indulge in Luxury"}
        description={
          holiday
            ? HOLIDAY_COPY.homepageDescription
            : "Experience the Collection. Experience the Luxury."
        }
        limit={4}
      />
      <TrustPressSection />
      <ScentFinder />
      <SkinConcernSection />
      <RitualSection />
      <SubscriptionSection />
      <FragranceMap />
      <JournalPreviewSection />
      <TestimonialsCarousel />
      <Newsletter />
    </>
  );
}
