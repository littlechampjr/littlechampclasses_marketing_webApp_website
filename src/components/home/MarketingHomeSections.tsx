import { CoursePurchaseBannerSection } from "@/components/course-purchase/CoursePurchaseBannerSection";
import { CTABand } from "@/components/home/CTABand";
import { CuriousHero } from "@/components/home/CuriousHero";
import { FacultyCarousel } from "@/components/home/FacultyCarousel";
import { FAQ } from "@/components/home/FAQ";
import { FeaturedPrograms } from "@/components/home/FeaturedPrograms";
import { Features } from "@/components/home/Features";
import { HeroFeatureBar } from "@/components/home/HeroFeatureBar";
import { HowItWorks } from "@/components/home/HowItWorks";
import { LiveClassShowcase } from "@/components/home/LiveClassShowcase";
import { MobileAppBanner } from "@/components/home/MobileAppBanner";
import { Programs } from "@/components/home/Programs";

/**
 * Full marketing homepage body (below layout header). Shared by `/` and `/dashboard` when the learner has no enrollments.
 */
export function MarketingHomeSections() {
  return (
    <>
      <CuriousHero />
      <HeroFeatureBar />
      <FeaturedPrograms />
      <Features />
      <LiveClassShowcase />
      <Programs />
      <CoursePurchaseBannerSection />
      <HowItWorks />
      <FacultyCarousel />
      <FAQ />
      <MobileAppBanner />
      <CTABand />
    </>
  );
}
