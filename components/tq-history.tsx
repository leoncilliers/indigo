import type { TqStatusHistory } from "@/lib/types";

interface TqHistoryProps {
  items: TqStatusHistory[];
}

export function TqHistory({ items }: TqHistoryProps) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h2 className="mb-3 text-base font-semibold text-zinc-900">Status History</h2>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="border-l-2 border-zinc-200 pl-3 text-sm">
            <div className="font-medium">
              {item.fromStatus ? `${item.fromStatus} -> ` : ""}
              {item.toStatus}
            </div>
            <div className="text-zinc-600">{new Date(item.createdAt).toLocaleString()}</div>
            {item.note ? <div className="text-zinc-700">{item.note}</div> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
