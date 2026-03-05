export type TqStatus = "draft" | "submitted" | "under_review" | "answered" | "closed";

export type UserRole = "member" | "reviewer" | "company_admin" | "platform_admin";

export interface Company {
  id: string;
  name: string;
  kind: "main_contractor" | "consultant" | "subcontractor" | "client";
  isActive: boolean;
}

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  companyId: string;
  role: UserRole;
}

export interface Project {
  id: string;
  name: string;
  code: string;
  description: string;
}

export interface Contract {
  id: string;
  projectId: string;
  code: string;
  title: string;
  description: string;
}

export interface ContractCompanyAccess {
  id: string;
  contractId: string;
  companyId: string;
  grantedBy: string;
  grantedAt: string;
}

export interface TechnicalQuery {
  id: string;
  projectId: string;
  contractId: string;
  number: string;
  title: string;
  description: string;
  discipline: string;
  location: string;
  status: TqStatus;
  dueDate: string | null;
  requesterId: string;
  assigneeId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TqComment {
  id: string;
  tqId: string;
  authorId: string;
  message: string;
  createdAt: string;
}

export interface TqAttachment {
  id: string;
  tqId: string;
  filename: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string;
  createdAt: string;
}

export interface TqStatusHistory {
  id: string;
  tqId: string;
  fromStatus: TqStatus | null;
  toStatus: TqStatus;
  changedBy: string;
  note: string | null;
  createdAt: string;
}

export interface NotificationEvent {
  id: string;
  tqId: string;
  eventType: "submitted" | "assigned" | "due_soon" | "answered" | "status_changed";
  recipientEmail: string;
  sentAt: string | null;
  metadata: Record<string, string>;
}
