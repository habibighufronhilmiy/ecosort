-- EcoSort AI - seed drop points (Kabupaten Indramayu)
-- Run after supabase/migrations/0001_init.sql, via Supabase SQL Editor.
--
-- These rows are DUMMY seed data for the H1 demo (see docs/06 Data & Database.md).
-- Names, addresses and coordinates are placeholders: coordinates point at the
-- kecamatan centre, not at a surveyed facility. Every row stays verified = false
-- until replaced by surveyed data in H3/H4 (docs/09 Timeline & Pembagian Tugas.md).
--
-- Idempotent: re-running only inserts rows whose name is not present yet.

insert into public.drop_points (name, lat, lng, accepted_types, address, verified)
select v.name, v.lat, v.lng, v.accepted_types, v.address, v.verified
from (values
  ('TPS 3R Indramayu Kota',
   -6.3264::numeric, 108.3249::numeric,
   array['organic','plastic','paper']::text[],
   'Kecamatan Indramayu, Kabupaten Indramayu', false),

  ('Bank Sampah Jatibarang',
   -6.4667::numeric, 108.3167::numeric,
   array['plastic','paper','metal']::text[],
   'Kecamatan Jatibarang, Kabupaten Indramayu', false),

  ('Bank Sampah Haurgeulis',
   -6.4333::numeric, 107.9500::numeric,
   array['plastic','paper']::text[],
   'Kecamatan Haurgeulis, Kabupaten Indramayu', false),

  ('TPS 3R Karangampel',
   -6.4667::numeric, 108.3667::numeric,
   array['organic','plastic','paper','glass']::text[],
   'Kecamatan Karangampel, Kabupaten Indramayu', false),

  ('Bank Sampah Losarang',
   -6.4500::numeric, 108.1500::numeric,
   array['plastic','metal','glass']::text[],
   'Kecamatan Losarang, Kabupaten Indramayu', false),

  ('TPS 3R Balongan',
   -6.3667::numeric, 108.4000::numeric,
   array['organic','plastic','hazardous']::text[],
   'Kecamatan Balongan, Kabupaten Indramayu', false),

  ('Bank Sampah Patrol',
   -6.3167::numeric, 108.1000::numeric,
   array['organic','paper']::text[],
   'Kecamatan Patrol, Kabupaten Indramayu', false),

  ('Bank Sampah Kroya',
   -6.4500::numeric, 108.0333::numeric,
   array['plastic','paper','metal']::text[],
   'Kecamatan Kroya, Kabupaten Indramayu', false),

  ('TPS 3R Gabuswetan',
   -6.4000::numeric, 107.9833::numeric,
   array['organic','plastic']::text[],
   'Kecamatan Gabuswetan, Kabupaten Indramayu', false),

  ('Bank Sampah Cantigi',
   -6.3333::numeric, 108.2333::numeric,
   array['plastic','glass','hazardous']::text[],
   'Kecamatan Cantigi, Kabupaten Indramayu', false)
) as v(name, lat, lng, accepted_types, address, verified)
where not exists (
  select 1 from public.drop_points d where d.name = v.name
);

-- Verification check: expect 10 rows, all verified = false.
-- select count(*) total, count(*) filter (where verified) verified from public.drop_points;