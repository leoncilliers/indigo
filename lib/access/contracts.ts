import {
  fetchContractAccess,
  fetchContractCompanyAccess,
  fetchContracts,
  isSupabaseConfigured,
} from "@/lib/supabase/data";
import { contractCompanyAccess, contracts } from "@/lib/mock-data";
import type { Contract, Profile } from "@/lib/types";

export async function getContractsForUser(profile: Profile): Promise<Contract[]> {
  if (isSupabaseConfigured()) {
    const [allContracts, accessRows] = await Promise.all([
      fetchContracts(),
      fetchContractCompanyAccess(),
    ]);

    if (profile.role === "platform_admin") {
      return allContracts;
    }

    const allowedContractIds = new Set(
      accessRows
        .filter((row) => row.companyId === profile.companyId)
        .map((row) => row.contractId),
    );

    return allContracts.filter((contract) => allowedContractIds.has(contract.id));
  }

  if (profile.role === "platform_admin") {
    return contracts;
  }

  const allowedContractIds = contractCompanyAccess
    .filter((row) => row.companyId === profile.companyId)
    .map((row) => row.contractId);

  return contracts.filter((contract) => allowedContractIds.includes(contract.id));
}

export async function canUserAccessContract(
  profile: Profile,
  contractId: string,
): Promise<boolean> {
  if (profile.role === "platform_admin") {
    return true;
  }

  if (isSupabaseConfigured()) {
    const accessRows = await fetchContractAccess(contractId);
    return accessRows.some((row) => row.companyId === profile.companyId);
  }

  return contractCompanyAccess.some(
    (row) => row.contractId === contractId && row.companyId === profile.companyId,
  );
}

export function canManageContractAccess(profile: Profile): boolean {
  return profile.role === "platform_admin" || profile.role === "company_admin";
}
