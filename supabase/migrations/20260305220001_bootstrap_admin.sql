-- Run after creating your first admin user to grant platform_admin and contract access:
--   select public.bootstrap_admin('your-email@example.com');

create or replace function public.bootstrap_admin(admin_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set role = 'platform_admin'
  where email = admin_email;

  insert into public.contract_company_access (contract_id, company_id, granted_by)
  select c.id, p.company_id, p.id
  from public.contracts c
  cross join public.profiles p
  where p.email = admin_email
  on conflict (contract_id, company_id) do nothing;
end;
$$;
