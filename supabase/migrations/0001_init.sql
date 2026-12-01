-- EcoSort AI - initial schema
-- Run via Supabase SQL Editor (not `supabase db push`)

create extension if not exists "uuid-ossp";

-- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text,
  points int not null default 0,
  created_at timestamptz not null default now()
);

-- scans
create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_url text,
  predicted_class text not null,
  confidence numeric not null,
  final_class text not null,
  corrected boolean not null default false,
  source text not null default 'gemini',
  points_awarded int not null default 10,
  created_at timestamptz not null default now()
);

-- scan_feedback
create table if not exists public.scan_feedback (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.scans(id) on delete cascade,
  corrected_class text not null,
  note text,
  created_at timestamptz not null default now()
);

-- drop_points
create table if not exists public.drop_points (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  lat numeric not null,
  lng numeric not null,
  accepted_types text[] not null default '{}',
  address text,
  verified boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- Grants (needed for anon/authenticated to access tables)
grant usage on schema public to anon, authenticated, service_role;
grant select on public.drop_points to anon, authenticated, service_role;
grant select, insert, update, delete on public.profiles to authenticated, service_role;
grant select, insert, update, delete on public.scans to authenticated, service_role;
grant select, insert, update, delete on public.scan_feedback to authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

-- RLS
alter table public.profiles enable row level security;
alter table public.scans enable row level security;
alter table public.scan_feedback enable row level security;
alter table public.drop_points enable row level security;

-- profiles policies
drop policy if exists profiles_select_own on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
drop policy if exists profiles_insert_own on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
drop policy if exists profiles_update_own on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- scans policies
drop policy if exists scans_select_own on public.scans;
create policy "scans_select_own" on public.scans
  for select using (auth.uid() = user_id);
drop policy if exists scans_insert_own on public.scans;
create policy "scans_insert_own" on public.scans
  for insert with check (auth.uid() = user_id);
drop policy if exists scans_update_own on public.scans;
create policy "scans_update_own" on public.scans
  for update using (auth.uid() = user_id);

-- scan_feedback policies
drop policy if exists feedback_insert_own on public.scan_feedback;
create policy "feedback_insert_own" on public.scan_feedback
  for insert with check (
    exists (select 1 from public.scans s where s.id = scan_id and s.user_id = auth.uid())
  );
drop policy if exists feedback_select_own on public.scan_feedback;
create policy "feedback_select_own" on public.scan_feedback
  for select using (
    exists (select 1 from public.scans s where s.id = scan_id and s.user_id = auth.uid())
  );

-- drop_points policies (read public; write via service role only)
drop policy if exists drop_points_select_public on public.drop_points;
create policy "drop_points_select_public" on public.drop_points
  for select using (true);

-- leaderboard view (use profiles.points maintained by trigger)
create or replace view public.leaderboard as
select id, nickname, points
from public.profiles
order by points desc
limit 10;

-- trigger: award points on scan insert
create or replace function public.award_points()
returns trigger as $$
begin
  update public.profiles set points = points + new.points_awarded where id = new.user_id;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_award_points on public.scans;
create trigger trg_award_points
  after insert on public.scans
  for each row execute function public.award_points();

-- storage bucket for scan images
insert into storage.buckets (id, name, public)
values ('scan-images', 'scan-images', false)
on conflict (id) do nothing;

drop policy if exists scan_images_insert_own on storage.objects;
create policy "scan_images_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'scan-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists scan_images_select_own on storage.objects;
create policy "scan_images_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'scan-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- seed drop points (Indramayu)
insert into public.drop_points (name, lat, lng, accepted_types, address, verified) values
  ('TPS 3R Indramayu', -6.3264, 108.3249, array['organic','plastic','paper'], 'Jl. ...', true),
  ('Bank Sampah Sejahtera', -6.3300, 108.3200, array['plastic','paper','metal'], 'Jl. ...', true)
on conflict do nothing;