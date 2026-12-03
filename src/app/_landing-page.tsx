"use client";

import Link from "next/link";
import { isLocalDevAuth } from "@/lib/supabase/client";
import HeroSection from "@/components/Landing/HeroSection";
import FeatureCards from "@/components/Landing/FeatureCards";
import CTASection from "@/components/Landing/CTASection";

export default function LandingPage() {
  const isLocalDev = isLocalDevAuth();

  return (
    <div>
      <HeroSection />
      <FeatureCards />
      <CTASection />
      {isLocalDev && (
        <div className="text-center pb-8">
          <Link
            href="/?dev=login"
            className="text-xs text-slate-stone hover:text-sage dark:hover:text-dark-primary underline transition-colors"
          >
            Admin anmelden (Local Dev)
          </Link>
        </div>
      )}
    </div>
  );
}
