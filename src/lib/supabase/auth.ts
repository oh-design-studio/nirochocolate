import "server-only";
import { io } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthUserSummary {
  id: string;
  email: string | null;
}

/** Reads the verified Supabase user for the current request without blocking outer layout shells. */
export async function getInitialAuthUser(): Promise<AuthUserSummary | null> {
  await io();

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    return user ? { id: user.id, email: user.email ?? null } : null;
  } catch {
    return null;
  }
}
