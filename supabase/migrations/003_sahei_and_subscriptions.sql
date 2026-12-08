-- Migration 003: Sahei Local Magazine & Premium Subscriptions (₹60/mo & Quarterly with 1-month exemption)

-- 1. Add premium flag to articles
alter table public.articles
  add column if not exists is_premium boolean not null default false;

-- 2. Sahei Magazine Issues & Long-Form Features
create table if not exists public.sahei_issues (
  id uuid primary key default gen_random_uuid(),
  issue_number integer not null,
  published_month text not null,
  title_en text not null,
  title_kuki text,
  subtitle_en text not null,
  subtitle_kuki text,
  cover_image_url text,
  editors_note_en text not null,
  editors_note_kuki text,
  body_en text not null,
  body_kuki text,
  is_premium boolean not null default true,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now()
);

-- 3. Reader Subscriptions (₹60/month, Quarterly ₹120 with 1-month exemption, or 1-Month Free Exemption)
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  subscriber_name text not null,
  contact text not null,
  plan_type text not null check (plan_type in ('monthly_60', 'quarterly_120_exempt', 'one_month_exemption')),
  amount_inr integer not null default 60,
  payment_ref text,
  status text not null default 'active' check (status in ('pending_verification', 'active', 'grace_exemption', 'expired')),
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.sahei_issues enable row level security;
alter table public.subscriptions enable row level security;

create policy "Public can read published Sahei issues"
  on public.sahei_issues for select
  using (status = 'published');

create policy "Public can create subscription requests"
  on public.subscriptions for insert
  with check (true);

create policy "Authenticated editors manage Sahei issues"
  on public.sahei_issues for all
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated editors manage subscriptions"
  on public.subscriptions for all
  to authenticated
  using (true)
  with check (true);

