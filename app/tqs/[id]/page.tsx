import { notFound, redirect } from "next/navigation";

import { uploadAttachmentAction } from "@/app/actions/attachments";
import { transitionTqAction } from "@/app/actions/tqs";
import { AppShell } from "@/components/app-shell";
import { TqHistory } from "@/components/tq-history";
import { TqStatusBadge } from "@/components/tq-status-badge";
import { getCurrentUserProfile } from "@/lib/auth/session";
import { contracts, projects } from "@/lib/mock-data";
import { getAllowedTransitions } from "@/lib/tq/workflow";
import { getTqDetailForUser } from "@/lib/tq/service";

interface TqDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function TqDetailPage({ params }: TqDetailPageProps) {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const { id } = await params;
  const detail = await getTqDetailForUser(profile, id);
  if (!detail) {
    notFound();
  }

  const project = projects.find((item) => item.id === detail.tq.projectId);
  const contract = contracts.find((item) => item.id === detail.tq.contractId);
  const transitions = getAllowedTransitions(detail.tq.status);

  return (
    <AppShell user={profile}>
      <div className="mb-4 rounded-lg border bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900">{detail.tq.number}</h1>
            <p className="text-zinc-700">{detail.tq.title}</p>
          </div>
          <TqStatusBadge status={detail.tq.status} />
        </div>
        <dl className="grid gap-3 text-sm md:grid-cols-3">
          <div>
            <dt className="text-zinc-600">Project</dt>
            <dd className="font-medium text-zinc-800">{project?.name}</dd>
          </div>
          <div>
            <dt className="text-zinc-600">Contract</dt>
            <dd className="font-medium text-zinc-800">
              {contract?.code} - {contract?.title}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-600">Location</dt>
            <dd className="font-medium text-zinc-800">{detail.tq.location}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-zinc-700">{detail.tq.description}</p>
      </div>

      <div className="mb-4 rounded-lg border bg-white p-4">
        <h2 className="mb-2 text-base font-semibold text-zinc-900">Workflow Actions</h2>
        <div className="flex flex-wrap gap-2">
          {transitions.map((status) => (
            <form key={status} action={transitionTqAction}>
              <input type="hidden" name="tqId" value={detail.tq.id} />
              <input type="hidden" name="toStatus" value={status} />
              <button type="submit" className="rounded border border-zinc-300 px-3 py-1.5 text-sm text-zinc-800 hover:bg-zinc-100">
                Move to {status.replace("_", " ")}
              </button>
            </form>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900">Attachments</h2>
            <form action={uploadAttachmentAction} className="flex items-center gap-2">
              <input type="hidden" name="tqId" value={detail.tq.id} />
              <input type="file" name="file" className="w-44 text-xs" required />
              <button type="submit" className="rounded border border-zinc-300 px-2 py-1 text-xs text-zinc-800 hover:bg-zinc-100">
                Upload
              </button>
            </form>
          </div>
          <ul className="space-y-2 text-sm">
            {detail.attachments.map((item) => (
              <li key={item.id} className="rounded border px-3 py-2">
                <div className="font-medium">{item.filename}</div>
                <div className="text-zinc-600">{item.storagePath}</div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <h2 className="mb-3 text-base font-semibold text-zinc-900">Comments</h2>
          <ul className="space-y-2 text-sm">
            {detail.comments.map((item) => (
              <li key={item.id} className="rounded border px-3 py-2">
                <div>{item.message}</div>
                <div className="text-zinc-600">{new Date(item.createdAt).toLocaleString()}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4">
        <TqHistory items={detail.history} />
      </div>
    </AppShell>
  );
}
