-- Create profile when a new user signs up via Supabase Auth.
-- Defaults to first company and 'member' role. Run bootstrap_admin() after first signup to promote to admin.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  first_company_id uuid;
begin
  select id into first_company_id from public.companies limit 1;
  if first_company_id is null then
    return new;
  end if;

  insert into public.profiles (id, email, full_name, company_id, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'email', new.email),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    first_company_id,
    'member'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
