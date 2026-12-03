"use client";

/**
 * Navigation items — NavItem link and mobile menu.
 * Extracted to keep Navbar.tsx under the max-lines limit.
 */

import { usePathname } from "next/navigation";
import Link from "next/link";

function NavItem({
  href,
  label,
  mobile = false,
  active,
}: {
  href: string;
  label: string;
  mobile?: boolean;
  active?: boolean;
}) {
  const pathname = usePathname();
  const isCurrent = active ?? pathname === href;
  const baseClass = mobile
    ? "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
    : "px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200";

  return (
    <Link
      href={href}
      className={`${baseClass} ${
        isCurrent
          ? "bg-[#3B5E4D] text-white"
          : "text-slate-stone hover:text-slate-ink text-slate-stone dark:hover:text-dark-text hover:bg-sage-mist/50 dark:hover:bg-muted"
      }`}
    >
      {label}
    </Link>
  );
}

export function MobileMenu({
  isAuthenticated,
  isSuperAdmin,
}: {
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
}) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href;

  return (
    <div className="md:hidden pb-4">
      <div className="flex flex-col gap-1">
        <NavItem href="/" label="Home" mobile active={isActive("/")} />
        {isAuthenticated && (
          <>
            <NavItem
              href="/turniere"
              label="Meine Turniere"
              mobile
              active={isActive("/turniere")}
            />
            <NavItem
              href="/neues-turnier"
              label="Neues Turnier"
              mobile
              active={isActive("/neues-turnier")}
            />
            {isSuperAdmin && (
              <NavItem
                href="/admin/activation-requests"
                label="Admin-Dashboard"
                mobile
                active={isActive("/admin/activation-requests")}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export { NavItem };
