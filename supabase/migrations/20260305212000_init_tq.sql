create extension if not exists "pgcrypto";

create type public.user_role as enum ('member', 'reviewer', 'company_admin', 'platform_admin');
create type public.tq_status as enum ('draft', 'submitted', 'under_review', 'answered', 'closed');
create type public.notification_event_type as enum ('submitted', 'assigned', 'due_soon', 'answered', 'status_changed');

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  kind text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table public.contracts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  code text not null,
  title text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  unique(project_id, code)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  company_id uuid not null references public.companies(id),
  role public.user_role not null default 'member',
  created_at timestamptz not null default now()
);

create table public.contract_company_access (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  granted_by uuid not null references public.profiles(id),
  granted_at timestamptz not null default now(),
  unique(contract_id, company_id)
);

create table public.tqs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id),
  contract_id uuid not null references public.contracts(id),
  number text not null unique,
  title text not null,
  description text not null,
  discipline text not null,
  location text not null,
  status public.tq_status not null default 'draft',
  due_date date,
  requester_id uuid not null references public.profiles(id),
  assignee_id uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tq_attachments (
  id uuid primary key default gen_random_uuid(),
  tq_id uuid not null references public.tqs(id) on delete cascade,
  filename text not null,
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null,
  uploaded_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.tq_comments (
  id uuid primary key default gen_random_uuid(),
  tq_id uuid not null references public.tqs(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  message text not null,
  created_at timestamptz not null default now()
);

create table public.tq_status_history (
  id uuid primary key default gen_random_uuid(),
  tq_id uuid not null references public.tqs(id) on delete cascade,
  from_status public.tq_status,
  to_status public.tq_status not null,
  changed_by uuid not null references public.profiles(id),
  note text,
  created_at timestamptz not null default now()
);

create table public.notification_events (
  id uuid primary key default gen_random_uuid(),
  tq_id uuid not null references public.tqs(id) on delete cascade,
  event_type public.notification_event_type not null,
  recipient_email text not null,
  sent_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.user_company_id()
returns uuid
language sql
stable
as $$
  select p.company_id
  from public.profiles p
  where p.id = auth.uid()
$$;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
as $$
  select exists(
    select 1
    from public.profiles p
    where p.id = auth.uid() and p.role = 'platform_admin'
  )
$$;

create or replace function public.has_contract_access(target_contract_id uuid)
returns boolean
language sql
stable
as $$
  select public.is_platform_admin()
    or exists (
      select 1
      from public.contract_company_access cca
      where cca.contract_id = target_contract_id
        and cca.company_id = public.user_company_id()
    )
$$;

alter table public.companies enable row level security;
alter table public.projects enable row level security;
alter table public.contracts enable row level security;
alter table public.profiles enable row level security;
alter table public.contract_company_access enable row level security;
alter table public.tqs enable row level security;
alter table public.tq_attachments enable row level security;
alter table public.tq_comments enable row level security;
alter table public.tq_status_history enable row level security;
alter table public.notification_events enable row level security;

create policy "profiles_select_self_or_admin"
on public.profiles for select
using (id = auth.uid() or public.is_platform_admin());

create policy "projects_select_with_contract_access"
on public.projects for select
using (
  public.is_platform_admin()
  or exists (
    select 1
    from public.contract_company_access cca
    join public.contracts c on c.id = cca.contract_id
    where c.project_id = projects.id and cca.company_id = public.user_company_id()
  )
);

create policy "contracts_select_with_company_access"
on public.contracts for select
using (
  public.has_contract_access(contracts.id)
);

create policy "contract_access_select_with_own_company_or_admin"
on public.contract_company_access for select
using (public.is_platform_admin() or company_id = public.user_company_id());

create policy "contract_access_admin_manage"
on public.contract_company_access for all
using (public.is_platform_admin())
with check (public.is_platform_admin());

create policy "tqs_select_with_contract_access"
on public.tqs for select
using (
  public.has_contract_access(tqs.contract_id)
);

create policy "tqs_insert_with_contract_access"
on public.tqs for insert
with check (
  public.has_contract_access(tqs.contract_id)
);

create policy "tqs_update_with_contract_access"
on public.tqs for update
using (
  public.has_contract_access(tqs.contract_id)
);

create policy "attachments_select_with_tq_access"
on public.tq_attachments for select
using (
  exists (
    select 1 from public.tqs t
    where t.id = tq_attachments.tq_id
      and public.has_contract_access(t.contract_id)
  )
);

create policy "comments_select_with_tq_access"
on public.tq_comments for select
using (
  exists (
    select 1 from public.tqs t
    where t.id = tq_comments.tq_id
      and public.has_contract_access(t.contract_id)
  )
);

create policy "history_select_with_tq_access"
on public.tq_status_history for select
using (
  exists (
    select 1 from public.tqs t
    where t.id = tq_status_history.tq_id
      and public.has_contract_access(t.contract_id)
  )
);

create policy "notifications_admin_only"
on public.notification_events for all
using (public.is_platform_admin())
with check (public.is_platform_admin());

insert into storage.buckets (id, name, public)
values ('tq-attachments', 'tq-attachments', false)
on conflict (id) do nothing;

create policy "tq_attachment_storage_select"
on storage.objects for select
using (
  bucket_id = 'tq-attachments'
  and (
    public.is_platform_admin()
    or exists (
      select 1
      from public.tq_attachments a
      join public.tqs t on t.id = a.tq_id
      where a.storage_path = storage.objects.name
        and public.has_contract_access(t.contract_id)
    )
  )
);

create policy "tq_attachment_storage_insert"
on storage.objects for insert
with check (
  bucket_id = 'tq-attachments'
  and (
    public.is_platform_admin()
    or exists (
      select 1
      from public.contract_company_access cca
      where cca.company_id = public.user_company_id()
    )
  )
);
