import { notFound, redirect } from "next/navigation";

import { grantContractAccessAction } from "@/app/actions/access";
import { AppShell } from "@/components/app-shell";
import { CompanyAccessManager } from "@/components/company-access-manager";
import { canManageContractAccess, canUserAccessContract } from "@/lib/access/contracts";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { contracts } from "@/lib/mock-data";
import { listCompanies, listContractAccess } from "@/lib/tq/service";

interface ContractAccessPageProps {
  params: Promise<{ id: string }>;
}

export default async function ContractAccessPage({ params }: ContractAccessPageProps) {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const { id } = await params;
  const contract = contracts.find((item) => item.id === id);
  if (!contract) {
    notFound();
  }

  if (!canManageContractAccess(profile) || !(await canUserAccessContract(profile, id))) {
    notFound();
  }

  const companies = await listCompanies();
  const accessRows = await listContractAccess(id);

  return (
    <AppShell user={profile}>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold text-zinc-900">Manage Contract Access</h1>
        <p className="text-sm text-zinc-700">
          {contract.code} - {contract.title}
        </p>
      </div>
      <CompanyAccessManager
        contractId={id}
        companies={companies}
        accessRows={accessRows}
        onToggleAccess={grantContractAccessAction}
      />
    </AppShell>
  );
}
