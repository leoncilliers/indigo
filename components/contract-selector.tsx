import type { Contract, Project } from "@/lib/types";

interface ContractSelectorProps {
  projects: Project[];
  contracts: Contract[];
}

export function ContractSelector({ projects, contracts }: ContractSelectorProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-zinc-800">Project</span>
        <select name="projectId" required className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-900">
          <option value="">Select project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.code} - {project.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-zinc-800">Contract</span>
        <select name="contractId" required className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-900">
          <option value="">Select contract</option>
          {contracts.map((contract) => (
            <option key={contract.id} value={contract.id}>
              {contract.code} - {contract.title}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
