import { cookies } from "next/headers";

import { profiles } from "@/lib/mock-data";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

const DEMO_COOKIE = "tq_demo_user";

export async function getCurrentUserProfile(): Promise<Profile | null> {
  const supabase = await getSupabaseServerClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data } = await supabase
        .from("profiles")
        .select("id,email,full_name,company_id,role")
        .eq("id", user.id)
        .single();

      if (data) {
        return {
          id: data.id,
          email: data.email,
          fullName: data.full_name,
          companyId: data.company_id,
          role: data.role,
        } as Profile;
      }
    }
  }

  const store = await cookies();
  const demoId = store.get(DEMO_COOKIE)?.value;
  if (!demoId) {
    return null;
  }

  return profiles.find((profile) => profile.id === demoId) ?? null;
}

export function getDemoCookieName(): string {
  return DEMO_COOKIE;
}
