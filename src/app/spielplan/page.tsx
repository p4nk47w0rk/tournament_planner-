"use client";

import { useEffect } from "react";
import { useAuth } from "@/lib/supabase/hooks";

export default function GlobalScheduleRedirect() {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/login";
    } else if (!isLoading && isAuthenticated) {
      // Redirect to the active tournament's schedule
      window.location.href = "/turnier/bambini-cup-2026/spielplan";
    }
  }, [isAuthenticated, isLoading]);

  return (
    <div className="min-h-screen bg-paper dark:bg-dark-bg flex items-center justify-center">
      <p className="text-slate-stone dark:text-dark-text-secondary">
        Weiterleitung...
      </p>
    </div>
  );
}
