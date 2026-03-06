import { getSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Company,
  Contract,
  ContractCompanyAccess,
  Profile,
  Project,
  TechnicalQuery,
  TqComment,
  TqAttachment,
  TqStatusHistory,
  TqStatus,
} from "@/lib/types";

function mapProject(row: {
  id: string;
  code: string;
  name: string;
  description: string;
}): Project {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
  };
}

function mapContract(row: {
  id: string;
  project_id: string;
  code: string;
  title: string;
  description: string;
}): Contract {
  return {
    id: row.id,
    projectId: row.project_id,
    code: row.code,
    title: row.title,
    description: row.description,
  };
}

function mapCompany(row: {
  id: string;
  name: string;
  kind: string;
  is_active: boolean;
}): Company {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind as Company["kind"],
    isActive: row.is_active,
  };
}

function mapContractAccess(row: {
  id: string;
  contract_id: string;
  company_id: string;
  granted_by: string;
  granted_at: string;
}): ContractCompanyAccess {
  return {
    id: row.id,
    contractId: row.contract_id,
    companyId: row.company_id,
    grantedBy: row.granted_by,
    grantedAt: row.granted_at,
  };
}

function mapTq(row: {
  id: string;
  project_id: string;
  contract_id: string;
  number: string;
  title: string;
  description: string;
  discipline: string;
  location: string;
  status: string;
  due_date: string | null;
  requester_id: string;
  assignee_id: string | null;
  created_at: string;
  updated_at: string;
}): TechnicalQuery {
  return {
    id: row.id,
    projectId: row.project_id,
    contractId: row.contract_id,
    number: row.number,
    title: row.title,
    description: row.description,
    discipline: row.discipline,
    location: row.location,
    status: row.status as TqStatus,
    dueDate: row.due_date,
    requesterId: row.requester_id,
    assigneeId: row.assignee_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapTqComment(row: {
  id: string;
  tq_id: string;
  author_id: string;
  message: string;
  created_at: string;
}): TqComment {
  return {
    id: row.id,
    tqId: row.tq_id,
    authorId: row.author_id,
    message: row.message,
    createdAt: row.created_at,
  };
}

function mapTqAttachment(row: {
  id: string;
  tq_id: string;
  filename: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  uploaded_by: string;
  created_at: string;
}): TqAttachment {
  return {
    id: row.id,
    tqId: row.tq_id,
    filename: row.filename,
    storagePath: row.storage_path,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    uploadedBy: row.uploaded_by,
    createdAt: row.created_at,
  };
}

function mapTqStatusHistory(row: {
  id: string;
  tq_id: string;
  from_status: string | null;
  to_status: string;
  changed_by: string;
  note: string | null;
  created_at: string;
}): TqStatusHistory {
  return {
    id: row.id,
    tqId: row.tq_id,
    fromStatus: row.from_status as TqStatus | null,
    toStatus: row.to_status as TqStatus,
    changedBy: row.changed_by,
    note: row.note,
    createdAt: row.created_at,
  };
}

export async function fetchProjects(): Promise<Project[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase.from("projects").select("id,code,name,description");
  if (error) return [];
  return (data ?? []).map(mapProject);
}

export async function fetchContracts(): Promise<Contract[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("contracts")
    .select("id,project_id,code,title,description");
  if (error) return [];
  return (data ?? []).map(mapContract);
}

export async function fetchContractById(id: string): Promise<Contract | null> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("contracts")
    .select("id,project_id,code,title,description")
    .eq("id", id)
    .single();
  if (error || !data) return null;
  return mapContract(data);
}

export async function fetchProjectById(id: string): Promise<Project | null> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("projects")
    .select("id,code,name,description")
    .eq("id", id)
    .single();
  if (error || !data) return null;
  return mapProject(data);
}

export async function fetchCompanies(): Promise<Company[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("companies")
    .select("id,name,kind,is_active");
  if (error) return [];
  return (data ?? []).map(mapCompany);
}

export async function fetchContractCompanyAccess(): Promise<ContractCompanyAccess[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("contract_company_access")
    .select("id,contract_id,company_id,granted_by,granted_at");
  if (error) return [];
  return (data ?? []).map((row) => ({
    ...mapContractAccess(row),
    grantedAt: row.granted_at,
  }));
}

export async function fetchTqs(filter?: {
  status?: TqStatus;
  contractId?: string;
  search?: string;
}): Promise<TechnicalQuery[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase.from("tqs").select("*");

  if (filter?.status) {
    query = query.eq("status", filter.status);
  }
  if (filter?.contractId) {
    query = query.eq("contract_id", filter.contractId);
  }
  const { data, error } = await query;
  if (error) return [];
  let results = (data ?? []).map(mapTq);

  if (filter?.search) {
    const q = filter.search.toLowerCase();
    results = results.filter(
      (tq) =>
        tq.number.toLowerCase().includes(q) ||
        tq.title.toLowerCase().includes(q) ||
        tq.description.toLowerCase().includes(q),
    );
  }

  return results;
}

export async function fetchTqById(tqId: string): Promise<TechnicalQuery | null> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("tqs")
    .select("*")
    .eq("id", tqId)
    .single();
  if (error || !data) return null;
  return mapTq(data);
}

export async function fetchTqAttachments(tqId: string): Promise<TqAttachment[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("tq_attachments")
    .select("*")
    .eq("tq_id", tqId);
  if (error) return [];
  return (data ?? []).map(mapTqAttachment);
}

export async function fetchTqComments(tqId: string): Promise<TqComment[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("tq_comments")
    .select("*")
    .eq("tq_id", tqId);
  if (error) return [];
  return (data ?? []).map(mapTqComment);
}

export async function fetchTqStatusHistory(tqId: string): Promise<TqStatusHistory[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("tq_status_history")
    .select("*")
    .eq("tq_id", tqId)
    .order("created_at", { ascending: true });
  if (error) return [];
  return (data ?? []).map(mapTqStatusHistory);
}

export async function fetchContractAccess(contractId: string): Promise<ContractCompanyAccess[]> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("contract_company_access")
    .select("id,contract_id,company_id,granted_by,granted_at")
    .eq("contract_id", contractId);
  if (error) return [];
  return (data ?? []).map((row) => ({
    ...mapContractAccess(row),
    grantedAt: typeof row.granted_at === "string" ? row.granted_at : new Date(row.granted_at).toISOString(),
  }));
}

export function isSupabaseConfigured(): boolean {
  return !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export async function getNextTqNumber(
  projectCode: string,
  contractCode: string,
  contractId: string,
): Promise<string> {
  const supabase = await getSupabaseServerClient();
  if (!supabase) return "";

  const { count, error } = await supabase
    .from("tqs")
    .select("*", { count: "exact", head: true })
    .eq("contract_id", contractId);

  if (error) return "";
  const seq = (count ?? 0) + 1;
  return `${projectCode}-${contractCode}-TQ-${String(seq).padStart(3, "0")}`;
}
