"use client";

/**
 * Login button variants — local dev and production.
 * Extracted from AuthSection to keep cyclomatic complexity low.
 */

import Link from "next/link";

export function AuthLocalDevLogin() {
  return (
    <Link
      href="/?dev=login"
      className="px-4 py-2 rounded-lg text-sm font-medium bg-[#D97757] text-white hover:bg-[#c46649] transition-colors"
    >
      Login
    </Link>
  );
}

export function AuthProdLogin() {
  return (
    <a
      href="/login"
      className="px-4 py-2 rounded-lg text-sm font-medium bg-[#D97757] text-white hover:bg-[#c46649] transition-colors"
    >
      Login
    </a>
  );
}
