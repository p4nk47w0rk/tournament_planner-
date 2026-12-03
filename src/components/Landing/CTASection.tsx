"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";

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

export default function CTASection() {
  const t = useTranslations("landing");

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="bg-sage/5 dark:bg-dark-primary/10 border border-sage/20 dark:border-dark-primary/20 rounded-3xl p-8 sm:p-12 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-ink dark:text-dark-text mb-4">
          {t("cta.title")}
        </h2>
        <p className="text-slate-stone dark:text-dark-text-secondary max-w-xl mx-auto mb-8">
          {t("cta.description")}
        </p>
        <Link
          href="/neues-turnier"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-sage dark:bg-dark-primary text-white text-lg font-semibold
                     hover:bg-opacity-90 dark:hover:bg-opacity-90 transition-all duration-200
                     shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-sage focus:ring-offset-2 dark:focus:ring-offset-dark-bg"
        >
          {t("cta.button")}
          <ArrowIcon className="w-5 h-5" />
        </Link>
      </div>
    </section>
  );
}
