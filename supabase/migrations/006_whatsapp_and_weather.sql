-- Migration 006: WhatsApp Group Intake Queue & District Weather Advisories

-- 1. WhatsApp Group Intake Inbox
create table if not exists public.whatsapp_inbox (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null default 'WhatsApp Reporter',
  group_name text not null default 'Thinglhang Reporters Group',
  target_section text not null default 'news' check (
    target_section in ('news', 'sports', 'jobs', 'schemes', 'weather', 'sahei', 'ads')
  ),
  district text not null default 'churachandpur',
  headline text not null,
  excerpt text not null,
  body text not null,
  raw_message text not null,
  media_url text,
  is_breaking boolean not null default false,
  is_premium boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'published', 'dismissed')),
  received_at timestamptz not null default now()
);

-- 2. Editor-Managed District Weather & Highway Advisories
create table if not exists public.weather_advisories (
  id uuid primary key default gen_random_uuid(),
  district_slug text not null check (
    district_slug in ('churachandpur', 'kangpokpi', 'jiribam', 'chandel')
  ),
  condition text not null,
  temp_c integer,
  highway_advisory text not null,
  farm_tip text not null,
  updated_at timestamptz not null default now()
);

alter table public.whatsapp_inbox enable row level security;
alter table public.weather_advisories enable row level security;

create policy "Public can read weather advisories"
  on public.weather_advisories for select
  using (true);

create policy "Editors manage whatsapp_inbox"
  on public.whatsapp_inbox for all
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());

create policy "Editors manage weather_advisories"
  on public.weather_advisories for all
  to authenticated
  using (public.is_editor())
  with check (public.is_editor());
