import Link from "next/link";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { listProjects } from "@/lib/tq/service";

export default async function ProjectsPage() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const items = await listProjects();

  return (
    <AppShell user={profile}>
      <h1 className="mb-4 text-2xl font-semibold text-zinc-900">Projects</h1>
      <div className="grid gap-3">
        {items.map((project) => (
          <article key={project.id} className="rounded-lg border bg-white p-4">
            <h2 className="text-lg font-semibold">{project.name}</h2>
            <p className="text-sm text-zinc-700">{project.description}</p>
            <div className="mt-3">
              <Link
                href={`/projects/${project.id}/contracts`}
                className="text-sm font-medium text-blue-700 hover:underline"
              >
                View contracts
              </Link>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
