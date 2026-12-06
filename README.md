# EcoSort AI

Klasifikasi sampah otomatis dengan AI untuk **IT Competition 2026** (Web Development, subtema Lingkungan & Keberlanjutan).

- Live demo: https://ecosort-taupe.vercel.app
- Repositori: https://github.com/habibighufronhilmiy/ecosort

Foto sampah dipotret dari browser, diklasifikasikan oleh Gemini, lalu pengguna mendapat panduan pembuangan, riwayat, peta tempat setor, dan poin yang bisa ditukar dengan reward. Tidak ada login dan tidak ada data pribadi; sesi memakai Supabase anonymous auth.

## Fitur

- **Scan** lewat kamera atau unggah foto, dengan consent opsional untuk menyimpan foto evaluasi.
- **Hasil AI** berisi kelas, confidence, panduan pembuangan, poin, dan sisa kuota harian.
- **Koreksi** hasil scan; panduan ikut berubah dan koreksi tidak dipakai melatih model otomatis.
- **Riwayat** scan per perangkat.
- **Peta** 49 titik: 4 tempat setor warga + 45 fasilitas referensi TPA/TPST.
- **Leaderboard** anonim dengan nickname opsional.
- **Tukar poin**: 6 reward (50–1.000 poin), kode redeem unik, riwayat penukaran.
- **Admin**: kelola drop point, katalog reward/stok, dan verifikasi redeem dengan `ADMIN_TOKEN`.
- **Fallback jujur**: jika AI gagal atau confidence rendah, tampil “Tidak dapat dikenali”, tanpa simpan dan tanpa poin.

## Stack

Next.js 16 (App Router) · TypeScript strict · Tailwind CSS 4 · Supabase (Postgres, Storage, anonymous auth) · Vercel · Gemini 3.5 Flash Lite → 3.5 Flash → fallback rule-based.

## Dokumentasi

- `docs/00 Handover.md` — status, keputusan, risiko.
- `docs/03 Arsitektur Sistem.md`, `docs/05 Desain AI.md`, `docs/06 Data & Database.md`, `docs/07 API Spec.md`.
- `docs/15 Q&A & Demo.md`, `docs/16 Evaluasi Model.md`, `docs/19 Katalog Reward.md`.
- `docs/20 Proposal Lomba.md`, `docs/21 Naskah Video Demo.md`.

## Prasyarat

- Node.js ≥ 20
- Proyek Supabase (free tier)
- Gemini API key (opsional untuk lokal; tanpa key, fallback rule-based tetap jalan)

## Environment

Salin `.env.example` lalu isi `.env.local`:

| Variabel | Wajib | Catatan |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | ya | `http://localhost:3000` saat lokal |
| `NEXT_PUBLIC_SUPABASE_URL` | ya | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ya | aman di client |
| `SUPABASE_SERVICE_ROLE_KEY` | ya | **server only**, jangan pernah diekspos |
| `GEMINI_API_KEY` | tidak | tanpa ini AI memakai fallback |
| `GEMINI_MODEL_PRIMARY` | tidak | default `gemini-3.5-flash-lite` |
| `GEMINI_MODEL_FALLBACK` | tidak | default `gemini-3.5-flash` |
| `IP_SALT` | ya | salt untuk hash rate limit |
| `ADMIN_TOKEN` | ya di production | wajib untuk CRUD admin |

## Setup lokal

```bash
npm ci
cp .env.example .env.local
# isi .env.local
```

Jalankan migrasi di Supabase SQL Editor, **berurutan**:

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_drop_point_kind.sql`
3. `supabase/migrations/0003_harden_backend.sql`
4. `supabase/migrations/0004_rewards.sql`
5. `supabase/migrations/0005_fix_redeem_rpc.sql`

`0005` wajib setelah `0004`: ia mengganti signature `redeem_reward` dan me-reload schema cache PostgREST.

Lalu seed:

```sql
-- supabase/seed/0001_drop_points.sql
-- supabase/seed/0002_rewards.sql
```

`0001_drop_points.sql` berisi 49 titik dari `data/drop-points/national.csv`: 4 tempat setor warga (`kind = collection_point`) dan 45 TPA/TPST sebagai fasilitas referensi (`kind = reference`). Seed idempotent. Jangan edit seed langsung; ubah CSV lalu jalankan `node scripts/build-drop-point-seed.mjs`.

`0002_rewards.sql` mengisi 6 reward; isinya dijaga `tests/data/reward-seed.test.ts` dan harus sinkron dengan `docs/19 Katalog Reward.md`.

Jalankan:

```bash
npm run dev
```

Buka http://localhost:3000.

## Perintah

```bash
npm run dev        # development
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm test           # Vitest, 155 test / 33 file
npm run build      # production build
npm run format     # Prettier
npm run smoke      # smoke test ke SMOKE_BASE_URL (default localhost:3000)
```

## Akun demo

Untuk menyiapkan akun presentasi:

1. Buka production, isi nickname (misalnya `DemoJuri`) di `/profil`.
2. Jalankan dari laptop:

```powershell
node --env-file=.env.local scripts/seed-demo-account.mjs --nickname DemoJuri --points 500 --reset-scans
```

Script memakai service role key, jadi hanya untuk lokal. Opsi `--dry-run` mengecek tanpa menulis.

## Dataset dan evaluasi

- **Commons:** 60 foto (10 per kelas), 52 lolos kurasi, akurasi 51/52 (98,1%) pada dataset tersebut. Detail di `docs/16`.
- **Field:** 6 foto HP tim di `data/dataset/field/` untuk menguji perilaku penolakan. Dua run terakhir: 2/4 foto non-sampah/campur ditolak, 2/2 objek plastik benar, 0 fallback. Hasil mentah di `data/dataset/field-eval-2026-12-06.json`.
- Angka field bersifat indikatif (`n=6`) dan tidak boleh diklaim sebagai akurasi lapangan.

## Struktur proyek

```
src/
├── app/          # route + route handler tipis
├── components/   # UI bersama
├── lib/          # env, db, AI router, geo, rate limit
└── features/     # scan, history, map, leaderboard, rewards, admin
tests/            # Vitest, mirror src/
supabase/         # migrations + seed
scripts/          # build seed, eval dataset, demo account, smoke
docs/             # spesifikasi, handover, proposal, naskah video
```

## Admin

Halaman admin meminta `x-admin-token` (disimpan hanya di memori tab):

- `/admin/drop-points` — CRUD titik peta.
- `/admin/rewards` — tambah reward, ubah harga/stok/status.
- `/admin/redemptions` — verifikasi kode dan ubah status `fulfilled`/`cancelled`.

## Deploy

Deploy lewat Vercel dengan environment yang sama seperti `.env.local`, lalu jalankan migrasi dan seed di Supabase production. Pastikan `ADMIN_TOKEN` terpasang dan alias production menunjuk commit terbaru.

## Tim

- Habibi — Backend, AI, Deploy (integrator)
- Rafli — Frontend & UX
- Radit — Data, Content, Docs, Testing

## Lisensi

MIT — lihat `LICENSE`. Lisensi foto dataset dirinci di `CREDITS.md`.
