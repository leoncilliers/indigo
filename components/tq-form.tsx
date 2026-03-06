import { ContractSelector } from "@/components/contract-selector";
import type { Contract, Project } from "@/lib/types";

interface TqFormProps {
  projects: Project[];
  contracts: Contract[];
  action: (formData: FormData) => void | Promise<void>;
}

export function TqForm({ projects, contracts, action }: TqFormProps) {
  return (
    <form action={action} className="space-y-4 rounded-lg border bg-white p-4">
      <ContractSelector projects={projects} contracts={contracts} />
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-zinc-800">Title</span>
        <input
          name="title"
          className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-900 placeholder:text-zinc-500"
          placeholder="e.g. Clarify slab opening dimensions at Grid B2"
          required
        />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-zinc-800">Description</span>
        <textarea
          name="description"
          className="min-h-32 rounded-md border border-zinc-300 px-3 py-2 text-zinc-900 placeholder:text-zinc-500"
          placeholder="Describe the query, reference drawing numbers, and include required response date."
          required
        />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Discipline</span>
          <input name="discipline" className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-900" required />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium text-zinc-800">Location</span>
          <input name="location" className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-900" required />
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-zinc-800">Due Date</span>
        <input name="dueDate" type="date" className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-900" />
      </label>
      <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50 px-3 py-4 text-sm text-zinc-700">
        Attachment upload will be enabled through Supabase Storage integration.
      </div>
      <button type="submit" className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white">
        Create TQ
      </button>
    </form>
  );
}
