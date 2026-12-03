"use client";

import {
  createClient,
  isLocalDevAuth,
  getLocalDevSession,
  getLocalDevUser,
} from "@/lib/supabase/client";
import { useEffect, useState, useCallback } from "react";

export function useSupabase() {
  return createClient();
}

function initLocalSession(
  setSession: React.Dispatch<
    React.SetStateAction<import("@supabase/supabase-js").Session | null>
  >,
  setLoading: React.Dispatch<React.SetStateAction<boolean>>
) {
  if (isLocalDevAuth()) {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("dev") === "logout") {
      setLoading(false);
      return;
    }
    setSession(getLocalDevSession());
    setLoading(false);
  }
}

function initLocalUser(
  setUser: React.Dispatch<
    React.SetStateAction<import("@supabase/supabase-js").User | null>
  >,
  setLoading: React.Dispatch<React.SetStateAction<boolean>>
) {
  if (isLocalDevAuth()) {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("dev") === "logout") {
      setLoading(false);
      return;
    }
    setUser(getLocalDevUser());
    setLoading(false);
  }
}

export function useSession() {
  const [session, setSession] = useState<
    import("@supabase/supabase-js").Session | null
  >(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initLocalSession(setSession, setLoading);

    const supabase = createClient();

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { session, loading };
}

export function useUser() {
  const [user, setUser] = useState<import("@supabase/supabase-js").User | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initLocalUser(setUser, setLoading);

    const supabase = createClient();

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
}

export function useAuth() {
  const { session, loading: sessionLoading } = useSession();
  const { user, loading: userLoading } = useUser();

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }, []);

  const signOut = useCallback(async () => {
    if (isLocalDevAuth()) {
      document.cookie = "sb-access-token-0=; path=/; max-age=0";
      document.cookie = "sb-refresh-token-0=; path=/; max-age=0";
      document.cookie = "sb-auth-token=; path=/; max-age=0";
      window.location.href = "/?dev=logout";
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  const isLoading = sessionLoading || userLoading;
  const isAuthenticated = !!session;
  const role = user?.user_metadata?.role as
    "super_admin" | "admin" | "user" | undefined;
  const isSuperAdmin = role === "super_admin";

  return {
    session,
    user,
    isLoading,
    isAuthenticated,
    signIn,
    signOut,
    role,
    isSuperAdmin,
  };
}
