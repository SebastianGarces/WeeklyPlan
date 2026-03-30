"use client";

import { LandingNav } from "./landing-nav";
import { HeroSection } from "./hero-section";
import { DemoSection } from "./demo-section";
import { FeaturesSection } from "./features-section";
import { AiSection } from "./ai-section";
import { ArchitectureSection } from "./architecture-section";
import { TechHighlightsSection } from "./tech-highlights-section";
import { CtaFooter } from "./cta-footer";

export function LandingPage() {
  return (
    <div className="min-h-screen">
      <LandingNav />
      <HeroSection />
      <DemoSection />
      <FeaturesSection />
      <AiSection />
      <ArchitectureSection />
      <TechHighlightsSection />
      <CtaFooter />
    </div>
  );
}
