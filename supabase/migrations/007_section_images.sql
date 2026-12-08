-- Migration 007: Add optional image_url to Local Jobs, Govt Schemes, Weather Advisories, and Local Ads

alter table public.local_jobs
  add column if not exists image_url text;

alter table public.govt_schemes
  add column if not exists image_url text;

alter table public.weather_advisories
  add column if not exists image_url text;

alter table public.local_ads
  add column if not exists image_url text;
