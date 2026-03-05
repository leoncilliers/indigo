import type { TqStatus } from "@/lib/types";

const statusStyles: Record<TqStatus, string> = {
  draft: "bg-zinc-200 text-zinc-800",
  submitted: "bg-blue-100 text-blue-800",
  under_review: "bg-amber-100 text-amber-800",
  answered: "bg-green-100 text-green-800",
  closed: "bg-zinc-300 text-zinc-900",
};

export function TqStatusBadge({ status }: { status: TqStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}>
      {status.replace("_", " ")}
    </span>
  );
}
