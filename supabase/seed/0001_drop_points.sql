-- EcoSort AI - seed drop points (Kabupaten Indramayu)
-- Run after supabase/migrations/0001_init.sql, via Supabase SQL Editor.
--
-- These rows are CURATED, not dummy: every facility below is named in a public
-- source and every coordinate resolves to a real place in OpenStreetMap. The
-- sources are listed per row so a reviewer can re-check them.
--
-- What "verified = true" means here: the facility exists, is operational, and
-- its pin lands on the right village/street. It does NOT mean the team surveyed
-- the site in person, and it does NOT mean opening hours or the exact gate are
-- confirmed. See docs/12 for the source list and the limits of this data.
--
-- Coordinates are the OSM node/area centre of the named place, so the pin is
-- accurate to roughly a village or street, not to a doorway. For two rows the
-- centre is a stand-in for a facility that has no public pin:
--   - Bank Sampah Induk Berlian is run by DLH, pinned at their office street.
--   - Bank Sampah Bumi Indramayu Lestari has no fixed site (weigh-ins rotate).
--
-- Idempotent: re-running inserts only rows whose name is not present yet.
--
-- Cleanup runs FIRST, and it is what makes the file a replacement rather than an
-- addition. Two sources seed placeholder rows that must not survive a reseed:
--   - supabase/migrations/0001_init.sql inserts 2 dummy rows, both verified = true
--     ('TPS 3R Indramayu', 'Bank Sampah Sejahtera'). Their address is literally
--     'Jl. ...', and leaving them in makes the map claim two facilities that do
--     not exist.
--   - the original H1 seed (PR #1) inserted 10 dummy rows, all verified = false.
--
-- Matching rule: verified = false OR one of the two known dummy names. The name
-- arm is needed because those two are verified = true and would otherwise slip
-- through. Rows created later by an admin through /admin/drop-points are
-- verified = true with a real name, so they are kept.

delete from public.drop_points
where verified = false
   or name in ('TPS 3R Indramayu', 'Bank Sampah Sejahtera');

insert into public.drop_points (name, lat, lng, accepted_types, address, verified)
select v.name, v.lat, v.lng, v.accepted_types, v.address, v.verified
from (values
  -- TPA Pecuk (landfill). Operational, named in DLH reporting and mapped in OSM.
  -- accepts: mixed municipal waste. Hazardous waste is NOT claimed here.
  ('TPA Pecuk',
   -6.339987::numeric, 108.300092::numeric,
   array['organic','plastic','paper','metal','glass']::text[],
   'Desa Pecuk, Kecamatan Sindang, Kabupaten Indramayu', true),

  -- Bank Sampah Induk Berlian, formed by DLH (news, 22 Jun 2026). Pinned at the
  -- DLH office street, Jl. Mayor Dasuki, Penganjang.
  ('Bank Sampah Induk Berlian',
   -6.321127::numeric, 108.318755::numeric,
   array['plastic','paper','metal','glass']::text[],
   'Jl. Mayor Dasuki No. 1, Penganjang, Kecamatan Sindang, Kabupaten Indramayu', true),

  -- Bank Sampah Jambangan Jaya, Kelurahan Lemahabang (DLH news, Feb 2025).
  -- Accepts sorted dry recyclables and pays out in cash or savings.
  ('Bank Sampah Jambangan Jaya',
   -6.330961::numeric, 108.323541::numeric,
   array['plastic','paper','metal','glass']::text[],
   'Kelurahan Lemahabang, Kecamatan Indramayu, Kabupaten Indramayu', true),

  -- Bank Sampah Bumi Indramayu Lestari (DLH news, Sep 2026). Community bank with
  -- rotating weigh-in points, so there is no single address to give. Pinned at
  -- Desa Rawadalem, its published weigh-in village.
  ('Bank Sampah Bumi Indramayu Lestari',
   -6.373557::numeric, 108.365472::numeric,
   array['plastic','paper','metal','glass']::text[],
   'Penimbangan bergilir, Desa Rawadalem, Kecamatan Balongan, Kabupaten Indramayu', true),

  -- TPS 3R Desa Ilir, Kecamatan Kandanghaur (DLH news, Feb 2025). Processes
  -- organic waste into liquid compost, so organic belongs in the list.
  ('TPS 3R Desa Ilir',
   -6.353795::numeric, 108.102463::numeric,
   array['organic','plastic','paper']::text[],
   'Desa Ilir, Kecamatan Kandanghaur, Kabupaten Indramayu', true)
) as v(name, lat, lng, accepted_types, address, verified)
where not exists (
  select 1 from public.drop_points d where d.name = v.name
);

-- Verification check: expect exactly 5 rows on a clean database, all verified = true.
-- If the count is higher, either an admin added a point (fine) or a placeholder
-- survived the cleanup (not fine). The name list below tells the two apart.
-- select name, verified from public.drop_points order by name;