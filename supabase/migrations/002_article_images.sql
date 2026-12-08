-- Add image fields to articles and create Supabase Storage bucket for news photos

alter table public.articles
  add column if not exists image_url text,
  add column if not exists image_caption text,
  add column if not exists image_credit text;

-- Create public bucket for newsroom images
insert into storage.buckets (id, name, public)
values ('news-images', 'news-images', true)
on conflict (id) do nothing;

-- Allow public viewing of newsroom images
create policy "Public can view news images"
  on storage.objects for select
  using (bucket_id = 'news-images');

-- Allow authenticated editors to upload/update/delete newsroom images
create policy "Authenticated editors manage news images"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'news-images')
  with check (bucket_id = 'news-images');

