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
import { canUserAccessContract, getContractsForUser } from "@/lib/access/contracts";
import type { Profile, TechnicalQuery, TqStatus } from "@/lib/types";

export interface TqFilter {
  status?: TqStatus;
  contractId?: string;
  search?: string;
}

export function listProjects() {
  return projects;
}

export function listCompanies() {
  return companies;
}

export function listContractsForProject(projectId: string) {
  return contracts.filter((contract) => contract.projectId === projectId);
}

export function listTqsForUser(profile: Profile, filter?: TqFilter): TechnicalQuery[] {
  const allowedContracts = new Set(getContractsForUser(profile).map((contract) => contract.id));

  return tqs
    .filter((tq) => allowedContracts.has(tq.contractId))
    .filter((tq) => (filter?.status ? tq.status === filter.status : true))
    .filter((tq) => (filter?.contractId ? tq.contractId === filter.contractId : true))
    .filter((tq) => {
      if (!filter?.search) {
        return true;
      }

      const q = filter.search.toLowerCase();
      return (
        tq.number.toLowerCase().includes(q) ||
        tq.title.toLowerCase().includes(q) ||
        tq.description.toLowerCase().includes(q)
      );
    });
}

export function getTqDetailForUser(profile: Profile, tqId: string) {
  const tq = tqs.find((item) => item.id === tqId);
  if (!tq) {
    return null;
  }

  if (!canUserAccessContract(profile, tq.contractId)) {
    return null;
  }

  return {
    tq,
    attachments: tqAttachments.filter((attachment) => attachment.tqId === tq.id),
    comments: tqComments.filter((comment) => comment.tqId === tq.id),
    history: tqStatusHistory.filter((event) => event.tqId === tq.id),
  };
}

export function listContractAccess(contractId: string) {
  return contractCompanyAccess.filter((row) => row.contractId === contractId);
}
