import type {
  Company,
  Contract,
  ContractCompanyAccess,
  Profile,
  Project,
  TechnicalQuery,
  TqAttachment,
  TqComment,
  TqStatusHistory,
} from "@/lib/types";

const now = new Date().toISOString();

export const companies: Company[] = [
  { id: "co-main", name: "Indigo Build", kind: "main_contractor", isActive: true },
  { id: "co-mep", name: "Acorn MEP", kind: "subcontractor", isActive: true },
  { id: "co-struct", name: "North Structural", kind: "consultant", isActive: true },
];

export const profiles: Profile[] = [
  {
    id: "user-admin",
    email: "admin@indigo.local",
    fullName: "Platform Admin",
    companyId: "co-main",
    role: "platform_admin",
  },
  {
    id: "user-reviewer",
    email: "reviewer@indigo.local",
    fullName: "Design Reviewer",
    companyId: "co-struct",
    role: "reviewer",
  },
  {
    id: "user-member",
    email: "member@indigo.local",
    fullName: "Site Engineer",
    companyId: "co-mep",
    role: "member",
  },
];

export const projects: Project[] = [
  {
    id: "prj-001",
    name: "Airport Terminal Expansion",
    code: "ATE",
    description: "Expansion works for terminal concourse and services.",
  },
];

export const contracts: Contract[] = [
  {
    id: "ctr-001",
    projectId: "prj-001",
    code: "C-101",
    title: "Mechanical and Plumbing",
    description: "MEP package for concourse A and B.",
  },
  {
    id: "ctr-002",
    projectId: "prj-001",
    code: "C-220",
    title: "Structural Steel",
    description: "Steel frame and roof trusses package.",
  },
];

export const contractCompanyAccess: ContractCompanyAccess[] = [
  {
    id: "cca-001",
    contractId: "ctr-001",
    companyId: "co-main",
    grantedBy: "user-admin",
    grantedAt: now,
  },
  {
    id: "cca-002",
    contractId: "ctr-001",
    companyId: "co-mep",
    grantedBy: "user-admin",
    grantedAt: now,
  },
  {
    id: "cca-003",
    contractId: "ctr-002",
    companyId: "co-main",
    grantedBy: "user-admin",
    grantedAt: now,
  },
  {
    id: "cca-004",
    contractId: "ctr-002",
    companyId: "co-struct",
    grantedBy: "user-admin",
    grantedAt: now,
  },
];

export const tqs: TechnicalQuery[] = [
  {
    id: "tq-001",
    projectId: "prj-001",
    contractId: "ctr-001",
    number: "ATE-C-101-TQ-001",
    title: "Confirm condensate drain route at Grid A4",
    description: "Please confirm if drain route can cross beam pocket at elevation +9.2m.",
    discipline: "Mechanical",
    location: "Grid A4",
    status: "under_review",
    dueDate: null,
    requesterId: "user-member",
    assigneeId: "user-reviewer",
    createdAt: now,
    updatedAt: now,
  },
];

export const tqComments: TqComment[] = [
  {
    id: "com-001",
    tqId: "tq-001",
    authorId: "user-reviewer",
    message: "Need mark-up sketch for beam clearance before final response.",
    createdAt: now,
  },
];

export const tqAttachments: TqAttachment[] = [
  {
    id: "att-001",
    tqId: "tq-001",
    filename: "drain-route-markup.pdf",
    storagePath: "contracts/ctr-001/tqs/tq-001/drain-route-markup.pdf",
    mimeType: "application/pdf",
    sizeBytes: 245000,
    uploadedBy: "user-member",
    createdAt: now,
  },
];

export const tqStatusHistory: TqStatusHistory[] = [
  {
    id: "hist-001",
    tqId: "tq-001",
    fromStatus: "draft",
    toStatus: "submitted",
    changedBy: "user-member",
    note: null,
    createdAt: now,
  },
  {
    id: "hist-002",
    tqId: "tq-001",
    fromStatus: "submitted",
    toStatus: "under_review",
    changedBy: "user-reviewer",
    note: "Assigned for design review",
    createdAt: now,
  },
];
