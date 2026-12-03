"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import ThemeToggle from "../Shared/ThemeToggle";
import LocaleSwitcher from "../Shared/LocaleSwitcher";
import { useAuth } from "@/lib/supabase/hooks";
import { TPIcon } from "../Shared/BrandSVGs";
import { isLocalDevAuth } from "@/lib/supabase/client";
import { AuthSection } from "./auth-section";
import { MobileMenu, NavItem } from "./nav-items";

export default function Navbar() {
  const { user, isAuthenticated, isLoading, signOut, isSuperAdmin } = useAuth();
  const _pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Measure scrollbar width and reserve space for consistent layout across pages
  useEffect(() => {
    const outer = document.createElement("div");
    Object.assign(outer.style, {
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      overflow: "hidden",
      visibility: "hidden",
      pointerEvents: "none",
      zIndex: "-1",
    });
    const inner = document.createElement("div");
    Object.assign(inner.style, { width: "100%", height: "200vh" });
    outer.appendChild(inner);
    document.body.appendChild(outer);

    const without = inner.offsetWidth;
    outer.style.overflowY = "scroll";
    const with_ = inner.offsetWidth;
    document.documentElement.style.setProperty(
      "--scrollbar-gutter",
      `${without - with_}px`
    );

    document.body.removeChild(outer);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    await signOut();
    localStorage.removeItem("edit-mode");
    // Force page refresh after logout so auth state updates everywhere
    window.location.href = "/";
  };

  return (
    <nav className="navbar sticky top-0 z-40 bg-paper shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
          <Link href="/" className="flex items-center gap-3">
            <TPIcon className="w-8 h-8 rounded-lg" />
            <span className="font-bold text-base tracking-tight text-slate-ink text-slate-ink hidden sm:block">
              TOURNAMENT PLANNER
            </span>
          </Link>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center gap-1">
            <NavItem href="/" label="Home" />
            {isAuthenticated && (
              <>
                <NavItem href="/turniere" label="Meine Turniere" />
                <NavItem href="/neues-turnier" label="Neues Turnier" />
                {isSuperAdmin && (
                  <NavItem href="/admin/activation-requests" label="Admin" />
                )}
              </>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <AuthSection
              isLoading={isLoading}
              isAuthenticated={isAuthenticated}
              user={user}
              isSuperAdmin={isSuperAdmin}
              handleLogout={handleLogout}
              isLocalDev={isLocalDevAuth()}
              dropdownRef={dropdownRef}
              dropdownOpen={dropdownOpen}
              setDropdownOpen={setDropdownOpen}
            />
            <LocaleSwitcher />
            <ThemeToggle />

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <MenuIcon open={mobileMenuOpen} />
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <MobileMenu
            isAuthenticated={isAuthenticated}
            isSuperAdmin={isSuperAdmin}
          />
        )}
      </div>
    </nav>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  const d = open ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16";

  return (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d={d}
      />
    </svg>
  );
}
