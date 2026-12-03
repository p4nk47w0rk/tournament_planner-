"use client";

/**
 * Auth section — thin coordinator that decides which auth UI to render.
 * Extracted from Navbar to keep the main component under the line limit.
 */

import { AuthDropdown } from "./auth-dropdown";
import { AuthLocalDevLogin, AuthProdLogin } from "./auth-login";

/**
 * Props forwarded from Navbar for state management.
 */
interface AuthSectionProps {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: unknown;
  isSuperAdmin: boolean;
  handleLogout: () => Promise<void>;
  isLocalDev: boolean;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  dropdownOpen: boolean;
  setDropdownOpen: (open: boolean) => void;
}

export function AuthSection({
  isLoading,
  isAuthenticated,
  user,
  isSuperAdmin,
  handleLogout,
  isLocalDev,
  dropdownRef,
  dropdownOpen,
  setDropdownOpen,
}: AuthSectionProps) {
  if (isLoading) {
    return (
      <div className="w-20 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
    );
  }

  if (isAuthenticated && user) {
    const email = (user as { email?: string })?.email?.split("@")[0] ?? "User";
    return (
      <AuthDropdown
        email={email}
        isSuperAdmin={isSuperAdmin}
        dropdownRef={dropdownRef}
        dropdownOpen={dropdownOpen}
        setDropdownOpen={setDropdownOpen}
        onLogout={handleLogout}
      />
    );
  }

  if (isLocalDev) {
    return <AuthLocalDevLogin />;
  }

  return <AuthProdLogin />;
}
