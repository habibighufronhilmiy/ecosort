-- EcoSort AI - reward catalog seed
-- Run after supabase/migrations/0004_rewards.sql.
-- Prices are proposals from docs/19; adjust before production if needed.

insert into public.rewards (name, description, cost_points, stock, kind, partner, active)
select v.name, v.description, v.cost_points, v.stock, v.kind, v.partner, true
from (values
  ('Donasi Rp5.000', 'Donasi untuk pengelolaan sampah bersama mitra.', 50, 999, 'donation', 'DLH/komunitas'),
  ('Paket Stiker EcoSort', '5 stiker EcoSort.', 100, 100, 'merchandise', 'Tim EcoSort'),
  ('Voucher UMKM Rp10.000', 'Voucher belanja di UMKM mitra.', 300, 50, 'voucher', 'UMKM mitra'),
  ('Tote Bag EcoSort', 'Tote bag kanvas EcoSort.', 500, 25, 'merchandise', 'Tim EcoSort'),
  ('Voucher UMKM Rp25.000', 'Voucher belanja di UMKM mitra.', 800, 20, 'voucher', 'UMKM mitra'),
  ('Paket Sembako', 'Beras 1 kg + minyak goreng.', 1000, 10, 'merchandise', 'Koperasi/UMKM')
) as v(name, description, cost_points, stock, kind, partner)
where not exists (
  select 1 from public.rewards r where r.name = v.name
);