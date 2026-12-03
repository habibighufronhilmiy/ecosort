# 06 Data & Database

## Tabel

### profiles
- id uuid PK
- anon_id text unique (device id)
- nickname text
- points int default 0
- created_at timestamptz

### scans
- id uuid PK
- anon_id text
- image_url text (opsional, Supabase Storage)
- predicted_class text
- confidence numeric
- final_class text
- corrected bool default false
- source text (gemini|groq|fallback)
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

## RLS
- profiles: user hanya row dengan anon_id = current (via header/cookie).
- scans: user hanya row sendiri.
- scan_feedback: insert only owner.
- drop_points: read public; write admin (role claim).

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
## Catatan implementasi
- Aktifkan Anonymous Sign-Ins di Supabase Dashboard (Authentication → Providers → Anonymous).
- Storage (opsional): bucket `scan-images` (private) untuk menyimpan foto; MVP bisa tidak menyimpan gambar (hemat storage), hanya simpan hash untuk cache.
- Service role key hanya dipakai di server (`import 'server-only'`); RLS tetap aktif untuk client.
