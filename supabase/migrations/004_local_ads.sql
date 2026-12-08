-- Migration 004: Local Business Ads & Community Classifieds

create table if not exists public.local_ads (
  id uuid primary key default gen_random_uuid(),
  slot text not null default 'classifieds' check (slot in ('leaderboard', 'classifieds', 'showcase')),
  business_name text not null,
  district text not null,
  category text not null,
  headline text not null,
  description text not null,
  contact_text text not null,
  badge text not null default 'Local Business',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.local_ads enable row level security;

create policy "Public can view active local ads"
  on public.local_ads for select
  using (is_active = true);

create policy "Authenticated editors manage local ads"
  on public.local_ads for all
  to authenticated
  using (true)
  with check (true);
