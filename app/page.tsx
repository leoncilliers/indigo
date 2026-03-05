import { redirect } from "next/navigation";

import { getCurrentUserProfile } from "@/lib/auth/session";

export default async function Home() {
  const profile = await getCurrentUserProfile();
  if (profile) {
    redirect("/tqs");
  }

  redirect("/login");
}
