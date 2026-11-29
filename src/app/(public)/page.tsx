import SectionHeading from "@/features/landing/components/HeroSection";
import StatsSection from "@/features/landing/components/StatsSection";
import CoursesSection from "@/features/landing/components/CoursesSection";
import FeaturesSection from "@/features/landing/components/FeaturesSection";
import TestimonialsSection from "@/features/landing/components/TestimonialsSection";
import CTASection from "@/features/landing/components/CTASection";
import HowItWorksSection from "@/features/landing/components/HowItWorksSection";

export default function HomePage() {
  return (
    <>
      <SectionHeading />
      <StatsSection />
      <CoursesSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <CTASection />
    </>
  );
}