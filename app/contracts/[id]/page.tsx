import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { canManageContractAccess, canUserAccessContract } from "@/lib/access/contracts";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { fetchContractById, isSupabaseConfigured } from "@/lib/supabase/data";
import { contracts } from "@/lib/mock-data";
import { listTqsForUser } from "@/lib/tq/service";

interface ContractDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ContractDetailPage({ params }: ContractDetailPageProps) {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const { id } = await params;
  const contract = isSupabaseConfigured()
    ? await fetchContractById(id)
    : contracts.find((item) => item.id === id) ?? null;
  if (!contract) {
    notFound();
  }

  if (!(await canUserAccessContract(profile, contract.id))) {
    notFound();
  }

  const tqs = await listTqsForUser(profile, { contractId: contract.id });

  return (
    <AppShell user={profile}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">
            {contract.code} - {contract.title}
          </h1>
          <p className="text-sm text-zinc-700">{contract.description}</p>
        </div>
        {canManageContractAccess(profile) ? (
          <Link
            href={`/admin/contracts/${contract.id}/access`}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-800 hover:bg-zinc-100"
          >
            Manage company access
          </Link>
        ) : null}
      </div>
      <div className="rounded-lg border bg-white p-4">
        <h2 className="mb-3 text-base font-semibold text-zinc-900">Contract TQs</h2>
        <ul className="space-y-2">
          {tqs.map((item) => (
            <li key={item.id} className="rounded border px-3 py-2 text-sm">
              <Link href={`/tqs/${item.id}`} className="font-medium text-blue-700 hover:underline">
                {item.number}
              </Link>
              <div className="text-zinc-800">{item.title}</div>
            </li>
          ))}
        </ul>
      </div>
    </AppShell>
  );
}
