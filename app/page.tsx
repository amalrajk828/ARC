"use client";

import React from "react";
import AdditionalServicesSection from "@/components/home/AdditionalServicesSection";
import ClosingMoonSection from "@/components/home/ClosingMoonSection";
import HeroCapabilitiesTransition from "@/components/home/HeroCapabilitiesTransition";
import PackagesRevealSection from "@/components/home/PackagesRevealSection";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSampleData } from "@/components/providers/SampleDataProvider";

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const { packages } = useSampleData();

  return (
    <div className="bg-black text-[#f4f1ea]">
      <HeroCapabilitiesTransition isAuthenticated={isAuthenticated} />

      <PackagesRevealSection
        packages={packages}
        isAuthenticated={isAuthenticated}
      />

      <AdditionalServicesSection isAuthenticated={isAuthenticated} />

      <ClosingMoonSection isAuthenticated={isAuthenticated} />
    </div>
  );
}
