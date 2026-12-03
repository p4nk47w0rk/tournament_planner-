"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";

function BrandIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.5}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
      />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 7l5 5m0 0l-5 5m5-5H6"
      />
    </svg>
  );
}

export default function HeroSection() {
  const t = useTranslations("landing");

  return (
    <section className="relative overflow-hidden">
      <div className="architectural-grid-bg absolute inset-0 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-2xl bg-sage/10 dark:bg-sage/20 flex items-center justify-center mx-auto mb-8">
            <BrandIcon className="w-9 h-9 text-sage dark:text-dark-primary" />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-ink dark:text-dark-text mb-4">
            {t("hero.title")}
          </h1>
          <p className="text-xl sm:text-2xl text-slate-stone dark:text-dark-text-secondary font-light max-w-2xl mx-auto mb-8">
            {t("hero.tagline")}
          </p>
          <Link
            href="/neues-turnier"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-sage dark:bg-dark-primary text-white text-lg font-semibold
                       hover:bg-opacity-90 dark:hover:bg-opacity-90 transition-all duration-200
                       shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-sage focus:ring-offset-2 dark:focus:ring-offset-dark-bg"
          >
            {t("hero.cta")}
            <ArrowIcon className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
