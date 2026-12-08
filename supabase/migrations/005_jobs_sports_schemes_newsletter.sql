-- Migration 005: Local Jobs, Sports, Govt Schemes/Portals, Newsletter, Audio Storage & Strict Editor RLS

-- 1. Editor allowlist helper for stricter RLS in production
create table if not exists public.admin_editors (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_editors enable row level security;

create or replace function public.is_editor()
returns boolean
language sql
stable
security definer
as $$
  select
    case
      -- If no rows are in admin_editors yet, allow any authenticated user (initial bootstrap)
      when not exists (select 1 from public.admin_editors) then auth.role() = 'authenticated'
      else exists (select 1 from public.admin_editors where user_id = auth.uid())
    end;
$$;

-- 2. Local Jobs & Opportunities
create table if not exists public.local_jobs (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_kuki text,
  employer text not null,
  district text not null,
  sector text not null,
  job_type text not null default 'Full-Time',
  salary_text text not null,
  deadline text not null,
  qualification text not null,
  description text not null,
  apply_contact text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id text not null,
  job_title text not null,
  applicant_name text not null,
  applicant_phone text not null,
  created_at timestamptz not null default now()
);

-- 3. Sports Match Center & Stories
create table if not exists public.sports_matches (
  id uuid primary key default gen_random_uuid(),
  sport text not null check (sport in ('Football', 'Archery', 'Badminton', 'Athletics')),
  tournament text not null,
  district text not null,
  home_team text not null,
  away_team text not null,
  score text not null,
  status text not null default 'Final' check (status in ('Final', 'Upcoming', 'Live')),
  match_date text not null,
  venue text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.sports_stories (
  id uuid primary key default gen_random_uuid(),
  sport text not null check (sport in ('Football', 'Archery', 'Badminton', 'Athletics')),
  district text not null,
  title_en text not null,
  title_kuki text,
  excerpt_en text not null,
  excerpt_kuki text,
  body_en text not null,
  image_url text,
  author text not null default 'Thinglhang Sports Desk',
  published_at date not null default current_date,
  created_at timestamptz not null default now()
);

-- 4. Govt Schemes & Official Recruitment Portals
create table if not exists public.govt_recruitment_portals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  scope text not null check (scope in ('Manipur State', 'All-India / Central')),
  sector text not null,
  posts_covered text not null,
  url text not null,
  domain_label text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.govt_schemes (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_kuki text,
  level text not null check (level in ('Manipur State', 'Central / All-India')),
  category text not null,
  department text not null,
  benefit_summary text not null,
  eligibility text not null,
  documents text not null,
  official_url text not null,
  official_label text not null,
  created_at timestamptz not null default now()
);

-- 5. Morning Hills Digest Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

-- Enable RLS
alter table public.local_jobs enable row level security;
alter table public.job_applications enable row level security;
alter table public.sports_matches enable row level security;
alter table public.sports_stories enable row level security;
alter table public.govt_recruitment_portals enable row level security;
alter table public.govt_schemes enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public Read Policies
create policy "Public can read active jobs"
  on public.local_jobs for select using (is_active = true);

create policy "Public can read sports matches"
  on public.sports_matches for select using (true);

create policy "Public can read sports stories"
  on public.sports_stories for select using (true);

create policy "Public can read govt portals"
  on public.govt_recruitment_portals for select using (true);

create policy "Public can read govt schemes"
  on public.govt_schemes for select using (true);

-- Public Insert Policies (Forms)
create policy "Public can submit job interest"
  on public.job_applications for insert with check (true);

create policy "Public can subscribe to newsletter"
  on public.newsletter_subscribers for insert with check (true);

-- Editor Write Policies (using is_editor())
create policy "Editors manage local_jobs"
  on public.local_jobs for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "Editors manage job_applications"
  on public.job_applications for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "Editors manage sports_matches"
  on public.sports_matches for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "Editors manage sports_stories"
  on public.sports_stories for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "Editors manage govt_recruitment_portals"
  on public.govt_recruitment_portals for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "Editors manage govt_schemes"
  on public.govt_schemes for all to authenticated using (public.is_editor()) with check (public.is_editor());

create policy "Editors manage newsletter_subscribers"
  on public.newsletter_subscribers for select to authenticated using (public.is_editor());

-- 6. Audio Briefings Storage Bucket
insert into storage.buckets (id, name, public)
values ('audio-briefings', 'audio-briefings', true)
on conflict (id) do nothing;

create policy "Public can listen to audio briefings"
  on storage.objects for select
  using (bucket_id = 'audio-briefings');

create policy "Editors manage audio briefings files"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'audio-briefings' and public.is_editor())
  with check (bucket_id = 'audio-briefings' and public.is_editor());
