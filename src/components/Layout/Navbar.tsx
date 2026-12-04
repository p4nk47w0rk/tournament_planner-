"use client";

import { useEffect, useState } from "react";
import ThemeToggle from "../Shared/ThemeToggle";
import LocaleSwitcher from "../Shared/LocaleSwitcher";
import { useAuth } from "@/lib/supabase/hooks";
import { useTranslations } from "next-intl";

export default function Navbar() {
  const { user, isAuthenticated, isLoading, signOut, role, isSuperAdmin } =
    useAuth();
  const t = useTranslations("nav");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userInitial = user?.email?.charAt(0).toUpperCase() ?? "T";

  const handleLogout = async () => {
    await signOut();
    setUserMenuOpen(false);
  };

  // Close user menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-user-menu]")) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <nav className="navbar sticky top-0 z-40 bg-white dark:bg-dark-card shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
          <a href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#D97757] flex items-center justify-center text-white text-sm font-bold font-mono">
              TP
            </div>
            <span className="font-bold text-base tracking-tight text-slate-ink dark:text-dark-text hidden sm:block">
              TOURNAMENT PLANNER
            </span>
          </a>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-1">
            <NavItem href="/" label={t("home")} />
            {isAuthenticated && (
              <>
                <NavItem href="/turniere" label={t("myTournaments")} />
                <NavItem href="/neues-turnier" label={t("newTournament")} />
              </>
            )}
          </div>

          {/* Right side: Auth + Locale + Theme */}
          <div className="flex items-center gap-2">
            {isLoading ? (
              <div className="w-20 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            ) : isAuthenticated && user ? (
              <>
                {/* User dropdown */}
                <div className="relative" data-user-menu>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setUserMenuOpen(!userMenuOpen);
                    }}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-secondary transition-colors"
                    aria-label="Benutzermenü"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#D97757] text-white flex items-center justify-center text-sm font-bold">
                      {userInitial}
                    </div>
                    <span className="hidden sm:block text-sm font-medium text-slate-ink dark:text-dark-text">
                      {user.email?.split("@")[0]}
                    </span>
                    <svg
                      className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>

                  {/* Dropdown */}
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-card rounded-xl shadow-lg border border-slate-200 dark:border-dark-border py-1 z-50">
                      <div className="px-3 py-2 border-b border-slate-100 dark:border-dark-border">
                        <p className="text-xs text-slate-500 dark:text-dark-text-secondary">
                          Angemeldet als
                        </p>
                        <p className="text-sm font-medium text-slate-ink dark:text-dark-text truncate">
                          {user.email}
                        </p>
                        {role && (
                          <p className="text-xs text-slate-400 dark:text-dark-text-tertiary mt-0.5">
                            Rolle: {role}
                          </p>
                        )}
                      </div>
                      {isSuperAdmin && (
                        <a
                          href="/admin/activation-requests"
                          className="block px-4 py-2 text-sm text-slate-700 dark:text-dark-text hover:bg-slate-50 dark:hover:bg-dark-secondary transition-colors"
                        >
                          Admin-Panel
                        </a>
                      )}
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        Abmelden
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <a
                href="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium bg-[#D97757] text-white hover:bg-[#c46649] transition-colors"
              >
                {t("login")}
              </a>
            )}

            <LocaleSwitcher />
            <ThemeToggle />

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
              aria-label={mobileMenuOpen ? "Menü schließen" : "Menü öffnen"}
              aria-expanded={mobileMenuOpen}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4">
            <div className="flex flex-col gap-1">
              <NavItem href="/" label={t("home")} mobile />
              {isAuthenticated && (
                <>
                  <NavItem href="/turniere" label={t("myTournaments")} mobile />
                  <NavItem
                    href="/neues-turnier"
                    label={t("newTournament")}
                    mobile
                  />
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

function NavItem({
  href,
  label,
  mobile = false,
}: {
  href: string;
  label: string;
  mobile?: boolean;
}) {
  const baseClass = mobile
    ? "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
    : "px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200";

  return (
    <a
      href={href}
      className={`${baseClass} text-slate-stone hover:text-slate-ink dark:text-dark-text-secondary dark:hover:text-dark-text hover:bg-sage-mist/50 dark:hover:bg-dark-border`}
    >
      {label}
    </a>
  );
}
