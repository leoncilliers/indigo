import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { getContractsForUser } from "@/lib/access/contracts";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { fetchProjectById, isSupabaseConfigured } from "@/lib/supabase/data";
import { projects } from "@/lib/mock-data";

interface ProjectContractsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectContractsPage({ params }: ProjectContractsPageProps) {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const { id } = await params;
  const project = isSupabaseConfigured()
    ? await fetchProjectById(id)
    : projects.find((item) => item.id === id) ?? null;
  if (!project) {
    notFound();
  }

  const visibleContracts = (await getContractsForUser(profile)).filter((contract) => contract.projectId === id);

  return (
    <AppShell user={profile}>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold text-zinc-900">{project.name}</h1>
        <p className="text-sm text-zinc-700">Contracts available to your company.</p>
      </div>
      <div className="grid gap-3">
        {visibleContracts.map((contract) => (
          <article key={contract.id} className="rounded-lg border bg-white p-4">
            <h2 className="font-semibold text-zinc-900">
              {contract.code} - {contract.title}
            </h2>
            <p className="text-sm text-zinc-700">{contract.description}</p>
            <div className="mt-3">
              <Link href={`/contracts/${contract.id}`} className="text-sm text-blue-700 hover:underline">
                View contract
              </Link>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
