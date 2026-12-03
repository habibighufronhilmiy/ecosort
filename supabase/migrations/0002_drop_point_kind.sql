-- EcoSort AI - add drop_points.kind
-- Run via Supabase SQL Editor after 0001_init.sql, before the drop point seed.
--
-- Why: the national dataset mixes two very different things.
--   collection_point = bank sampah / TPS 3R that takes household waste.
--   reference        = TPA/TPST that processes waste; residents cannot hand
--                      waste over there.
-- Listing a landfill as a place to drop sorted plastic is misleading, so the
-- map needs to tell them apart. Existing rows default to collection_point, the
-- stricter reading: they only show up as a drop-off if someone says they are.

alter table public.drop_points
  add column if not exists kind text not null default 'collection_point';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'drop_points_kind_check'
  ) then
    alter table public.drop_points
      add constraint drop_points_kind_check
      check (kind in ('collection_point', 'reference'));
  end if;
end $$;

-- A reference pin is not a drop-off, so it must not advertise accepted classes.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'drop_points_reference_types_check'
  ) then
    alter table public.drop_points
      add constraint drop_points_reference_types_check
      check (kind <> 'reference' or cardinality(accepted_types) = 0);
  end if;
end $$;

create index if not exists drop_points_kind_idx on public.drop_points (kind);

-- Backfill existing rows. Older seeds marked every TPA as verified with all five
-- accepted classes; leaving them alone would keep telling users a landfill takes
-- their sorted plastic. Names are the only signal the old rows carry, so match the
-- Indonesian facility naming convention.
update public.drop_points
set kind = 'reference',
    accepted_types = '{}'
where kind = 'collection_point'
  and name ~* '^(TPA|TPST|TPAS|TPPAS|TPPASR)\M';

-- TPA Piyungan was closed permanently in March 2024 and is scheduled to stop
-- receiving waste entirely in January 2026. An existing database may still hold
-- the row from the earlier seed, which only deletes verified = false rows.
delete from public.drop_points where name = 'TPA Piyungan';