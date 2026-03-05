insert into public.companies (id, name, kind)
values
  ('00000000-0000-0000-0000-000000000001', 'Indigo Build', 'main_contractor'),
  ('00000000-0000-0000-0000-000000000002', 'Acorn MEP', 'subcontractor'),
  ('00000000-0000-0000-0000-000000000003', 'North Structural', 'consultant')
on conflict (id) do nothing;

insert into public.projects (id, code, name, description)
values
  ('10000000-0000-0000-0000-000000000001', 'ATE', 'Airport Terminal Expansion', 'Expansion works for terminal concourse and services.')
on conflict (id) do nothing;

insert into public.contracts (id, project_id, code, title, description)
values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'C-101', 'Mechanical and Plumbing', 'MEP package for concourse A and B.'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'C-220', 'Structural Steel', 'Steel frame and roof trusses package.')
on conflict (id) do nothing;
