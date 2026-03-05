import { contractCompanyAccess, contracts } from "@/lib/mock-data";
import type { Contract, Profile } from "@/lib/types";

export function getContractsForUser(profile: Profile): Contract[] {
  if (profile.role === "platform_admin") {
    return contracts;
  }

  const allowedContractIds = contractCompanyAccess
    .filter((row) => row.companyId === profile.companyId)
    .map((row) => row.contractId);

  return contracts.filter((contract) => allowedContractIds.includes(contract.id));
}

export function canUserAccessContract(profile: Profile, contractId: string): boolean {
  if (profile.role === "platform_admin") {
    return true;
  }

  return contractCompanyAccess.some(
    (row) => row.contractId === contractId && row.companyId === profile.companyId,
  );
}

export function canManageContractAccess(profile: Profile): boolean {
  return profile.role === "platform_admin" || profile.role === "company_admin";
}
