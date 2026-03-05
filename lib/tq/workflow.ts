import type { TqStatus, UserRole } from "@/lib/types";

const transitionMap: Record<TqStatus, TqStatus[]> = {
  draft: ["submitted"],
  submitted: ["under_review", "closed"],
  under_review: ["answered", "closed"],
  answered: ["closed", "under_review"],
  closed: [],
};

const roleMatrix: Partial<Record<UserRole, TqStatus[]>> = {
  member: ["draft", "submitted"],
  reviewer: ["under_review", "answered"],
  company_admin: ["submitted", "under_review", "answered", "closed"],
  platform_admin: ["draft", "submitted", "under_review", "answered", "closed"],
};

export function getAllowedTransitions(currentStatus: TqStatus): TqStatus[] {
  return transitionMap[currentStatus];
}

export function canTransitionStatus(
  role: UserRole,
  fromStatus: TqStatus,
  toStatus: TqStatus,
): boolean {
  const allowedForCurrent = transitionMap[fromStatus];
  const allowedForRole = roleMatrix[role] ?? [];
  return allowedForCurrent.includes(toStatus) && allowedForRole.includes(toStatus);
}
