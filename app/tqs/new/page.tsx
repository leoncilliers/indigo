import Link from "next/link";
import { redirect } from "next/navigation";

import { createTqAction } from "@/app/actions/tqs";
import { AppShell } from "@/components/app-shell";
import { TqForm } from "@/components/tq-form";
import { getContractsForUser } from "@/lib/access/contracts";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { projects } from "@/lib/mock-data";

export default async function NewTqPage() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const availableContracts = await getContractsForUser(profile);

  return (
    <AppShell user={profile}>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900">Create Technical Query</h1>
        <Link href="/tqs" className="text-sm text-blue-700 hover:underline">
          Back to list
        </Link>
      </div>
      <TqForm projects={projects} contracts={availableContracts} action={createTqAction} />
    </AppShell>
  );
}
