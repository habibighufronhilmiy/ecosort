-- EcoSort AI - harden backend ownership
-- Run after 0001 and 0002.

-- Clients may read their own rows (RLS), but must not write directly.
-- All writes go through server route handlers using the service role.
revoke insert, update, delete on public.profiles from anon, authenticated;
revoke insert, update, delete on public.scans from anon, authenticated;
revoke insert, update, delete on public.scan_feedback from anon, authenticated;
revoke insert, update, delete on public.drop_points from anon, authenticated;

-- Keep service role as the only writer.
grant all privileges on all tables in schema public to service_role;

-- Speed up daily point checks in /api/classify.
create index if not exists scans_user_created_idx
  on public.scans (user_id, created_at desc);

-- Remove legacy placeholder rows if an older database still has them.
delete from public.drop_points
where name in (
  'TPS 3R Indramayu',
  'Bank Sampah Sejahtera',
  'TPS 3R Indramayu Kota',
  'Bank Sampah Jatibarang',
  'Bank Sampah Haurgeulis',
  'TPS 3R Karangampel',
  'Bank Sampah Losarang',
  'TPS 3R Balongan',
  'Bank Sampah Patrol',
  'Bank Sampah Kroya',
  'TPS 3R Gabuswetan',
  'Bank Sampah Cantigi'
);