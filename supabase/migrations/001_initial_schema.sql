-- Thinglhang Post Initial Schema
-- Run this in Supabase SQL Editor or via Supabase MCP apply_migration

create extension if not exists "pgcrypto";

-- 1. Articles
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  district text not null default 'all-hills',
  category text not null default 'cso-desk',
  cso_tag text,
  title_en text not null,
  title_kuki text,
  excerpt_en text not null,
  excerpt_kuki text,
  body_en text not null,
  body_kuki text,
  quote_highlight text,
  author_name text not null default 'Thinglhang Desk',
  read_minutes integer not null default 4,
  is_featured boolean not null default false,
  is_breaking boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 2. Verified CSO & Humanitarian Bulletins
create table if not exists public.cso_bulletins (
  id uuid primary key default gen_random_uuid(),
  organization text not null,
  district text not null default 'all-hills',
  title_en text not null,
  title_kuki text,
  summary_en text not null,
  summary_kuki text,
  bulletin_type text not null default 'resolution' check (bulletin_type in ('resolution', 'humanitarian', 'advisory', 'press-release')),
  is_verified boolean not null default true,
  effective_date date not null default current_date,
  attachment_url text,
  created_at timestamptz not null default now()
);

-- 3. Daily 2-Minute Audio Briefings
create table if not exists public.audio_briefings (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_kuki text,
  summary_en text not null,
  summary_kuki text,
  duration_seconds integer not null default 120,
  audio_url_en text,
  audio_url_kuki text,
  published_date date not null default current_date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Community Tip-Line ("Send a Dispatch")
create table if not exists public.community_dispatches (
  id uuid primary key default gen_random_uuid(),
  reporter_name text not null default 'Anonymous',
  contact_info text,
  district text not null default 'churachandpur',
  category text not null default 'ground-report',
  headline text not null,
  details text not null,
  media_url text,
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'published', 'rejected')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.articles enable row level security;
alter table public.cso_bulletins enable row level security;
alter table public.audio_briefings enable row level security;
alter table public.community_dispatches enable row level security;

-- Public read policies
create policy "Public can read published articles"
  on public.articles for select
  using (status = 'published');

create policy "Public can read CSO bulletins"
  on public.cso_bulletins for select
  using (true);

create policy "Public can read active audio briefings"
  on public.audio_briefings for select
  using (is_active = true);

-- Public insert for community tip-line
create policy "Public can submit community dispatches"
  on public.community_dispatches for insert
  with check (true);

-- Authenticated editor policies
create policy "Authenticated editors manage articles"
  on public.articles for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated editors manage CSO bulletins"
  on public.cso_bulletins for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated editors manage audio briefings"
  on public.audio_briefings for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated editors manage community dispatches"
  on public.community_dispatches for all
  to authenticated
  using (true)
  with check (true);

