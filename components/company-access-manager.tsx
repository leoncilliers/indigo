import type { Company, ContractCompanyAccess } from "@/lib/types";

interface CompanyAccessManagerProps {
  contractId: string;
  companies: Company[];
  accessRows: ContractCompanyAccess[];
  onToggleAccess: (formData: FormData) => void | Promise<void>;
}

export function CompanyAccessManager({ contractId, companies, accessRows, onToggleAccess }: CompanyAccessManagerProps) {
  const accessByCompany = new Set(accessRows.map((row) => row.companyId));

  return (
    <div className="rounded-lg border bg-white p-4">
      <h2 className="mb-3 text-base font-semibold text-zinc-900">Contract Company Access</h2>
      <p className="mb-4 text-sm text-zinc-700">
        MVP admin action surface. Hook this UI to grant/revoke server actions.
      </p>
      <ul className="space-y-2">
        {companies.map((company) => (
          <li key={company.id} className="flex items-center justify-between rounded border px-3 py-2 text-sm">
            <div>
              <div className="font-medium">{company.name}</div>
              <div className="text-zinc-600">{company.kind}</div>
            </div>
            <form action={onToggleAccess}>
              <input type="hidden" name="contractId" value={contractId} />
              <input type="hidden" name="companyId" value={company.id} />
              <button
                type="submit"
                className={`rounded-full px-2 py-1 text-xs ${
                  accessByCompany.has(company.id) ? "bg-green-100 text-green-800" : "bg-zinc-200 text-zinc-700"
                }`}
              >
                {accessByCompany.has(company.id) ? "Revoke access" : "Grant access"}
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
