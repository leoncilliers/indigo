import {
  companies,
  contractCompanyAccess,
  contracts,
  projects,
  tqAttachments,
  tqComments,
  tqStatusHistory,
  tqs,
} from "@/lib/mock-data";
import {
  fetchCompanies,
  fetchContractAccess,
  fetchContracts,
  fetchProjects,
  fetchTqAttachments,
  fetchTqById,
  fetchTqComments,
  fetchTqStatusHistory,
  fetchTqs,
  isSupabaseConfigured,
} from "@/lib/supabase/data";
import { canUserAccessContract, getContractsForUser } from "@/lib/access/contracts";
import type { Profile, TechnicalQuery, TqStatus } from "@/lib/types";

export interface TqFilter {
  status?: TqStatus;
  contractId?: string;
  search?: string;
}

export async function listProjects(): Promise<typeof projects> {
  if (isSupabaseConfigured()) {
    return fetchProjects();
  }
  return projects;
}

export async function listCompanies(): Promise<typeof companies> {
  if (isSupabaseConfigured()) {
    return fetchCompanies();
  }
  return companies;
}

export async function listContractsForProject(
  projectId: string,
): Promise<typeof contracts> {
  if (isSupabaseConfigured()) {
    const allContracts = await fetchContracts();
    return allContracts.filter((c) => c.projectId === projectId);
  }
  return contracts.filter((contract) => contract.projectId === projectId);
}

export async function listTqsForUser(
  profile: Profile,
  filter?: TqFilter,
): Promise<TechnicalQuery[]> {
  const allowedContracts = await getContractsForUser(profile);
  const allowedContractIds = new Set(allowedContracts.map((c) => c.id));

  if (isSupabaseConfigured()) {
    const results = await fetchTqs(filter);
    return results.filter((tq) => allowedContractIds.has(tq.contractId));
  }

  return tqs
    .filter((tq) => allowedContractIds.has(tq.contractId))
    .filter((tq) => (filter?.status ? tq.status === filter.status : true))
    .filter((tq) => (filter?.contractId ? tq.contractId === filter.contractId : true))
    .filter((tq) => {
      if (!filter?.search) return true;
      const q = filter.search.toLowerCase();
      return (
        tq.number.toLowerCase().includes(q) ||
        tq.title.toLowerCase().includes(q) ||
        tq.description.toLowerCase().includes(q)
      );
    });
}

export async function getTqDetailForUser(
  profile: Profile,
  tqId: string,
): Promise<{
  tq: TechnicalQuery;
  attachments: { id: string; tqId: string; filename: string; storagePath: string; mimeType: string; sizeBytes: number; uploadedBy: string; createdAt: string }[];
  comments: { id: string; tqId: string; authorId: string; message: string; createdAt: string }[];
  history: { id: string; tqId: string; fromStatus: TqStatus | null; toStatus: TqStatus; changedBy: string; note: string | null; createdAt: string }[];
} | null> {
  if (isSupabaseConfigured()) {
    const tq = await fetchTqById(tqId);
    if (!tq) return null;

    if (!(await canUserAccessContract(profile, tq.contractId))) {
      return null;
    }

    const [attachments, comments, history] = await Promise.all([
      fetchTqAttachments(tqId),
      fetchTqComments(tqId),
      fetchTqStatusHistory(tqId),
    ]);

    return { tq, attachments, comments, history };
  }

  const tq = tqs.find((item) => item.id === tqId);
  if (!tq) return null;

  if (!(await canUserAccessContract(profile, tq.contractId))) {
    return null;
  }

  return {
    tq,
    attachments: tqAttachments.filter((a) => a.tqId === tq.id),
    comments: tqComments.filter((c) => c.tqId === tq.id),
    history: tqStatusHistory.filter((h) => h.tqId === tq.id),
  };
}

export async function listContractAccess(
  contractId: string,
): Promise<typeof contractCompanyAccess> {
  if (isSupabaseConfigured()) {
    return fetchContractAccess(contractId);
  }
  return contractCompanyAccess.filter((row) => row.contractId === contractId);
}
