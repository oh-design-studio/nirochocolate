"use client";

import React, {
  createContext,
  use,
  useContext,
  useEffect,
  useState,
} from "react";
import type { AuthUserSummary } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AuthContextValue {
  initialUserPromise: Promise<AuthUserSummary | null>;
  clientUser: AuthUserSummary | null | undefined;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Shares the streamed server auth promise and reactive client auth state across components. */
export function AuthProvider({
  initialUserPromise,
  children,
}: {
  initialUserPromise: Promise<AuthUserSummary | null>;
  children: React.ReactNode;
}) {
  const [clientUser, setClientUser] = useState<
    AuthUserSummary | null | undefined
  >(undefined);

  useEffect(() => {
    setClientUser(undefined);
  }, [initialUserPromise]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createSupabaseBrowserClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") return;
      setClientUser(
        session?.user
          ? { id: session.user.id, email: session.user.email ?? null }
          : null
      );
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext value={{ initialUserPromise, clientUser }}>
      {children}
    </AuthContext>
  );
}

/** Reads the current user; call inside a `<Suspense>` boundary so server auth can stream cleanly. */
export function useAuthUser(): AuthUserSummary | null {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuthUser must be used within AuthProvider");
  }
  const serverUser = use(ctx.initialUserPromise);
  return ctx.clientUser !== undefined ? ctx.clientUser : serverUser;
}
