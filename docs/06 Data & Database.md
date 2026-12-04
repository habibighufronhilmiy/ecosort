# 06 Data & Database

## Tabel

### profiles
- id uuid PK, FK → auth.users.id
- nickname text
- points int default 0 (hanya bertambah lewat trigger `award_points`)
- created_at timestamptz

### scans
- id uuid PK
- user_id uuid FK → auth.users.id
- image_url text (opsional, Supabase Storage)
- predicted_class text
- confidence numeric
- final_class text
- corrected bool default false
- source text (gemini|fallback)
- points_awarded int default 10
- created_at timestamptz

### scan_feedback
- id uuid PK
- scan_id uuid FK → scans.id
- corrected_class text
- note text
- created_at timestamptz

### drop_points
- id uuid PK
- name text
- lat numeric
- lng numeric
- kind text default 'collection_point' (`collection_point` | `reference`, migrasi `0002`)
- accepted_types text[] (organic,plastic,paper,metal,glass,hazardous)
- address text
- verified bool default false
- created_by text
- created_at timestamptz

Constraint dari `0002_drop_point_kind.sql`: `kind` harus salah satu dari dua nilai,
dan baris `reference` tidak boleh punya `accepted_types`.

### rewards (migrasi `0004`)
- id uuid PK
- name text unique (kunci idempotensi seed `0002_rewards.sql`)
- description text
- cost_points int check > 0
- stock int check >= 0
- kind text (`voucher` | `merchandise` | `donation`)
- partner text
- active bool default true
- created_at timestamptz

### redemptions (migrasi `0004`)
- id uuid PK
- user_id uuid FK → auth.users.id
- reward_id uuid FK → rewards.id
- cost_points int check > 0 (harga saat ditukar, bukan harga sekarang)
- status text (`pending` | `fulfilled` | `cancelled`)
- code text unique (10 karakter hex, dibuat RPC)
- created_at, updated_at timestamptz

Index `redemptions_user_created_idx` untuk riwayat per user.

## RPC redeem

`public.redeem_reward(p_reward_id uuid, p_user_id uuid)` (versi final:
`0005_fix_redeem_rpc.sql`) `security definer`, `set search_path = public`.

Satu transaksi: kunci baris reward `for update` → cek aktif & stok → kunci profil
`for update` → cek poin → potong poin → kurangi stok → insert redemption + kode.
Gagal dengan `REWARD_NOT_FOUND`, `OUT_OF_STOCK`, `PROFILE_NOT_FOUND`,
`INSUFFICIENT_POINTS`. Hanya `service_role` yang boleh `execute`, karena user id
dikirim dari server setelah verifikasi token — bukan dari client.

## RLS
- profiles: user hanya row sendiri (`auth.uid() = id`).
- scans: user hanya row sendiri.
- scan_feedback: insert/select hanya owner lewat `scans.user_id`.
- drop_points: read public; write admin (role claim).
- rewards: read public, **hanya reward `active = true`**; tulis hanya service role.
- redemptions: user hanya row miliknya; tulis hanya service role (RPC).

Catatan: sejak `0003_harden_backend.sql`, client `anon`/`authenticated` tidak punya
hak insert/update/delete di `profiles`, `scans`, `scan_feedback`, `drop_points`.
Semua tulis lewat route handler server dengan service role.

## Seed
- Source of truth: `data/drop-points/national.csv` (49 titik terverifikasi: 4 tempat
  setor + 45 referensi TPA/TPST, 16 provinsi).
  Seed SQL dan `PREVIEW_SEED_DROP_POINTS` digenerate dari CSV oleh
  `scripts/build-drop-point-seed.mjs`; jangan edit dua file hasil generate langsung.
- 4 titik Indramayu ber-`kind = collection_point` dari sumber DLH (Bank Sampah Induk
  Berlian, Bank Sampah Jambangan Jaya, Bank Sampah Bumi Indramayu Lestari, TPS 3R
  Desa Ilir). TPA Pecuk dan 44 TPA/TPST lain ber-`kind = reference` dengan
  `accepted_types` kosong: warga tidak bisa menyetor ke TPA, jadi pin itu bukan
  tujuan setor. Sumber dan batas akurasinya ada di `docs/12`. Semua `verified = true`.
- Seed idempotent (`where not exists` per nama), jadi aman dijalankan ulang.
- Seed **membersihkan placeholder dulu** sebelum insert:
  `delete from public.drop_points where verified = false or name in (...)`. Ini
  perlu karena `0001_init.sql` menyisipkan 2 baris dummy `verified = true`
  (`TPS 3R Indramayu`, `Bank Sampah Sejahtera`, alamatnya `'Jl. ...'`), dan seed
  H1 lama menyisipkan 10 baris dummy `verified = false`. Tanpa cleanup, peta
  mencampur keduanya dengan data terverifikasi.
- Setelah seed dijalankan pada database bersih (migration + seed saja), tabel
  `drop_points` berisi **tepat 49 baris**, semua `verified = true`. Kalau admin
  sudah menambah titik lewat `/admin/drop-points`, jumlahnya jadi 49 + N: baris
  admin tidak ikut terhapus karena `verified = true` dengan nama asli, tidak
  cocok aturan cleanup.
- Preview tanpa Supabase memakai `PREVIEW_SEED_DROP_POINTS` di
  `src/lib/drop-points.ts`. Isinya **harus sama** dengan 49 baris seed (nama,
  koordinat, `kind`, jenis, alamat, `verified`); `tests/lib/drop-points.test.ts`
  dan `tests/data/drop-point-national.test.ts` gagal kalau keduanya berbeda. Jangan
  menaruh placeholder di preview, karena seed menghapusnya dari database dan peta
  akan kembali mengklaim titik yang tidak ada.
- Anonymous profile dibuat on first scan.
- Seed reward: `supabase/seed/0002_rewards.sql`, dijalankan **setelah**
  `0004_rewards.sql` + `0005_fix_redeem_rpc.sql`. Isinya harus sama dengan tabel
  katalog di `docs/19`; `tests/data/reward-seed.test.ts` gagal kalau berbeda.
  Idempotent lewat `name` (`where not exists`), jadi aman dijalankan ulang dan
  tidak menimpa stok yang sudah terpotong.
## Catatan implementasi
- Aktifkan Anonymous Sign-Ins di Supabase Dashboard (Authentication → Providers → Anonymous).
- Storage (opsional): bucket `scan-images` (private) untuk menyimpan foto; MVP bisa tidak menyimpan gambar (hemat storage), hanya simpan hash untuk cache.
- Service role key hanya dipakai di server (`import 'server-only'`); RLS tetap aktif untuk client.
