"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { getDemoCookieName } from "@/lib/auth/session";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { profiles } from "@/lib/mock-data";
import { isSupabaseConfigured } from "@/lib/supabase/data";

export async function demoSignIn(formData: FormData): Promise<void> {
  const selectedUser = formData.get("userId");
  if (typeof selectedUser !== "string") {
    return;
  }

  const exists = profiles.some((profile) => profile.id === selectedUser);
  if (!exists) {
    return;
  }

  const cookieStore = await cookies();
  cookieStore.set(getDemoCookieName(), selectedUser, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  redirect("/tqs");
}

export async function signOut(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseServerClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  const cookieStore = await cookies();
  cookieStore.delete(getDemoCookieName());
  redirect("/login");
}
