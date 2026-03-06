import Link from "next/link";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { TqStatusBadge } from "@/components/tq-status-badge";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { contracts, projects } from "@/lib/mock-data";
import { listTqsForUser } from "@/lib/tq/service";
import type { TqStatus } from "@/lib/types";

interface TqsPageProps {
  searchParams: Promise<{
    status?: string;
    contractId?: string;
    search?: string;
  }>;
}

export default async function TqsPage({ searchParams }: TqsPageProps) {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const params = await searchParams;
  const status = isTqStatus(params.status) ? params.status : undefined;
  const items = await listTqsForUser(profile, {
    status,
    contractId: params.contractId,
    search: params.search,
  });

  return (
    <AppShell user={profile}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">Technical Queries</h1>
          <p className="text-sm text-zinc-700">Contract-scoped TQ tracking with audit visibility.</p>
        </div>
        <Link href="/tqs/new" className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white">
          New TQ
        </Link>
      </div>
      <form className="mb-4 grid gap-3 rounded-lg border bg-white p-4 md:grid-cols-4">
        <input
          name="search"
          defaultValue={params.search}
          className="rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-500"
          placeholder="Search number, title, description"
        />
        <select name="status" defaultValue={params.status ?? ""} className="rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-900">
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="submitted">Submitted</option>
          <option value="under_review">Under review</option>
          <option value="answered">Answered</option>
          <option value="closed">Closed</option>
        </select>
        <select
          name="contractId"
          defaultValue={params.contractId ?? ""}
          className="rounded border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
        >
          <option value="">All contracts</option>
          {contracts.map((contract) => (
            <option key={contract.id} value={contract.id}>
              {contract.code} - {contract.title}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded bg-zinc-900 px-4 py-2 text-sm text-white">
          Apply filters
        </button>
      </form>
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="min-w-full text-sm">
          <thead className="border-b bg-zinc-100 text-left">
            <tr>
              <th className="px-3 py-2 font-medium text-zinc-800">TQ Number</th>
              <th className="px-3 py-2 font-medium text-zinc-800">Title</th>
              <th className="px-3 py-2 font-medium text-zinc-800">Project</th>
              <th className="px-3 py-2 font-medium text-zinc-800">Contract</th>
              <th className="px-3 py-2 font-medium text-zinc-800">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const project = projects.find((projectRow) => projectRow.id === item.projectId);
              const contract = contracts.find((contractRow) => contractRow.id === item.contractId);
              return (
                <tr key={item.id} className="border-b last:border-b-0">
                  <td className="px-3 py-2">
                    <Link href={`/tqs/${item.id}`} className="font-medium text-blue-700 hover:underline">
                      {item.number}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-zinc-800">{item.title}</td>
                  <td className="px-3 py-2 text-zinc-800">{project?.name}</td>
                  <td className="px-3 py-2 text-zinc-800">{contract?.code}</td>
                  <td className="px-3 py-2">
                    <TqStatusBadge status={item.status} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}

function isTqStatus(value: string | undefined): value is TqStatus {
  return value === "draft" || value === "submitted" || value === "under_review" || value === "answered" || value === "closed";
}
