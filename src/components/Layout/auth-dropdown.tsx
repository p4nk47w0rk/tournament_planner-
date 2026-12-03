"use client";

/**
 * User dropdown — rendered when the user is authenticated.
 * Extracted from AuthSection to keep cyclomatic complexity low.
 */

import Link from "next/link";

interface AuthDropdownProps {
  email: string;
  isSuperAdmin: boolean;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  dropdownOpen: boolean;
  setDropdownOpen: (open: boolean) => void;
  onLogout: () => void;
}

export function AuthDropdown({
  email,
  isSuperAdmin,
  dropdownRef,
  dropdownOpen,
  setDropdownOpen,
  onLogout,
}: AuthDropdownProps) {
  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-sage-mist/50 dark:hover:bg-muted transition-colors"
      >
        <div className="w-7 h-7 rounded-full bg-sage/20 dark:bg-dark-primary/30 flex items-center justify-center text-xs font-bold text-sage dark:text-dark-primary">
          {email.charAt(0).toUpperCase()}
        </div>
        <span className="hidden sm:inline truncate max-w-[120px]">{email}</span>
        <ChevronDownIcon open={dropdownOpen} />
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-1 w-48 bg-paper dark:bg-dark-bg border border-slate-hairline dark:border-dark-border rounded-xl shadow-lg py-1 z-50">
          {isSuperAdmin && (
            <Link
              href="/admin/activation-requests"
              onClick={() => setDropdownOpen(false)}
              className="block px-4 py-2 text-sm text-slate-ink dark:text-dark-text hover:bg-sage-mist/50 dark:hover:bg-muted"
            >
              ⚙️ Admin-Dashboard
            </Link>
          )}
          <button
            onClick={onLogout}
            className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            Abmelden
          </button>
        </div>
      )}
    </div>
  );
}

function ChevronDownIcon({ open }: { open: boolean }) {
  const rotation = open ? "rotate-180" : "";
  return (
    <svg
      className={`w-4 h-4 transition-transform duration-200 ${rotation}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 9l-7 7-7-7"
      />
    </svg>
  );
}
