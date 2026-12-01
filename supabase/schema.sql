-- ScholarMatch database schema (Supabase / PostgreSQL)
-- Apply with: npm run db:setup  (idempotent)

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Scholarships
-- ---------------------------------------------------------------------------
create table if not exists public.scholarships (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  provider text not null default '',
  level text not null default 'Central' check (level in ('Central', 'State', 'CSR')),
  award text not null default '',
  award_amount bigint,
  description text not null default '',

  -- Matching criteria. Empty arrays / NULL mean "no restriction".
  course_levels text[] not null default '{}',
  categories text[] not null default '{}',
  income_max bigint,
  states text[] not null default '{}',
  min_marks integer,

  -- Student-facing guidance, fully editable from /admin-man
  required_documents jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  common_mistakes jsonb not null default '[]'::jsonb,
  who_cannot_apply jsonb not null default '[]'::jsonb,
  reference_links jsonb not null default '[]'::jsonb,
  live_updates jsonb not null default '[]'::jsonb,
  custom_rules jsonb not null default '{}'::jsonb,

  -- Timeline
  portal_open_date date,
  registration_deadline date,
  college_submission_deadline date,
  receiving_month text not null default '',

  official_url text not null default '',
  application_window text not null default '',
  is_active boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe upgrades for databases created by the first version of the app.
alter table public.scholarships add column if not exists common_mistakes jsonb not null default '[]'::jsonb;
alter table public.scholarships add column if not exists who_cannot_apply jsonb not null default '[]'::jsonb;
alter table public.scholarships add column if not exists reference_links jsonb not null default '[]'::jsonb;
alter table public.scholarships add column if not exists live_updates jsonb not null default '[]'::jsonb;
alter table public.scholarships add column if not exists custom_rules jsonb not null default '{}'::jsonb;
alter table public.scholarships add column if not exists portal_open_date date;
alter table public.scholarships add column if not exists registration_deadline date;
alter table public.scholarships add column if not exists college_submission_deadline date;
alter table public.scholarships add column if not exists receiving_month text not null default '';

create index if not exists scholarships_active_idx on public.scholarships (is_active);
create index if not exists scholarships_featured_idx on public.scholarships (featured) where featured;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists scholarships_touch_updated_at on public.scholarships;
create trigger scholarships_touch_updated_at
before update on public.scholarships
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Quiz configuration (admin-editable)
-- ---------------------------------------------------------------------------
create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  title text not null,
  subtitle text not null default '',
  options jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  is_core boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists quiz_questions_touch_updated_at on public.quiz_questions;
create trigger quiz_questions_touch_updated_at
before update on public.quiz_questions
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Site-wide live updates (glitches, deadline changes, verification notices)
-- ---------------------------------------------------------------------------
create table if not exists public.live_updates (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  description text not null default '',
  status text not null default 'info' check (status in ('info', 'warning', 'critical', 'resolved')),
  link text not null default '',
  is_active boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'live_updates_title_key') then
    alter table public.live_updates add constraint live_updates_title_key unique (title);
  end if;
end $$;

drop trigger if exists live_updates_touch_updated_at on public.live_updates;
create trigger live_updates_touch_updated_at
before update on public.live_updates
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Contact messages
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Security: public reads only of active content; contact form can insert.
-- Admin writes use the direct Postgres owner connection, bypassing RLS.
-- ---------------------------------------------------------------------------
alter table public.scholarships enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.live_updates enable row level security;
alter table public.contact_messages enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.scholarships to anon, authenticated;
grant select on public.quiz_questions to anon, authenticated;
grant select on public.live_updates to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;

drop policy if exists "Public can view active scholarships" on public.scholarships;
create policy "Public can view active scholarships"
  on public.scholarships for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Public can view active quiz questions" on public.quiz_questions;
create policy "Public can view active quiz questions"
  on public.quiz_questions for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Public can view active updates" on public.live_updates;
create policy "Public can view active updates"
  on public.live_updates for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Anyone can send a contact message" on public.contact_messages;
create policy "Anyone can send a contact message"
  on public.contact_messages for insert to anon, authenticated
  with check (true);
