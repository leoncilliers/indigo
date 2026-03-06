# Indigo Technical Queries (MVP)

Mobile-responsive Technical Queries app for construction projects with contract-scoped access.

## MVP Highlights

- Project -> Contract -> TQ hierarchy.
- Multi-company model where each user belongs to one company.
- Contract-company access grants managed by admin users.
- TQ workflow states: `draft`, `submitted`, `under_review`, `answered`, `closed`.
- Attachment metadata, comments, and immutable status history.
- Notification hooks for submission and status changes.

## Tech Stack

- Next.js App Router + TypeScript + Tailwind.
- Supabase (Postgres, Auth, Storage, Row Level Security).
- Server actions for write paths and workflow updates.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example`.

3. Run the app:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000).

If Supabase env values are not configured, the app still runs in demo mode with seeded in-memory sample data and demo login users.

## Environment Variables

Required for Supabase-backed mode:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Optional for email notifications:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

## Database and Security

Schema and policies are in `supabase/migrations/`:
- `20260305212000_init_tq.sql` – main schema
- `20260305220000_profile_on_signup.sql` – auto-create profile when user signs up
- `20260305220001_bootstrap_admin.sql` – helper to promote first user to admin

Seed records are in `supabase/seed.sql`.

**After first Supabase signup:** Run `select public.bootstrap_admin('your@email.com');` in the SQL Editor to grant yourself platform_admin and contract access.

Key tables:

- `companies`, `profiles`
- `projects`, `contracts`, `contract_company_access`
- `tqs`, `tq_attachments`, `tq_comments`, `tq_status_history`
- `notification_events`

## Important Routes

- `/login` demo sign in
- `/tqs` TQ list with filters
- `/tqs/new` create TQ against a contract
- `/tqs/[id]` TQ detail + workflow actions + audit history
- `/projects` and `/projects/[id]/contracts`
- `/contracts/[id]`
- `/admin/contracts/[id]/access`

## Notes

- Access control is contract-scoped to prevent project-wide overexposure.
- Admin grant/revoke UI is scaffolded and connected to server actions.
- Notification sending is environment-aware and no-ops when SMTP is not configured.
