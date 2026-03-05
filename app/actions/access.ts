"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { canManageContractAccess } from "@/lib/access/contracts";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { contractCompanyAccess } from "@/lib/mock-data";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function grantContractAccessAction(formData: FormData): Promise<void> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  if (!canManageContractAccess(profile)) {
    redirect("/tqs");
  }

  const contractId = formData.get("contractId");
  const companyId = formData.get("companyId");
  if (typeof contractId !== "string") {
    return;
  }
  if (typeof companyId !== "string") {
    return;
  }

  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const { data: existing } = await supabase
      .from("contract_company_access")
      .select("id")
      .eq("contract_id", contractId)
      .eq("company_id", companyId)
      .maybeSingle();

    if (existing?.id) {
      await supabase.from("contract_company_access").delete().eq("id", existing.id);
    } else {
      await supabase.from("contract_company_access").insert({
        contract_id: contractId,
        company_id: companyId,
        granted_by: profile.id,
      });
    }
  } else {
    const existing = contractCompanyAccess.find(
      (row) => row.contractId === contractId && row.companyId === companyId,
    );
    if (existing) {
      const index = contractCompanyAccess.findIndex((row) => row.id === existing.id);
      if (index >= 0) {
        contractCompanyAccess.splice(index, 1);
      }
    } else {
      contractCompanyAccess.push({
        id: crypto.randomUUID(),
        contractId,
        companyId,
        grantedBy: profile.id,
        grantedAt: new Date().toISOString(),
      });
    }
  }

  revalidatePath(`/admin/contracts/${contractId}/access`);
  revalidatePath(`/contracts/${contractId}`);
}
