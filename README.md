# EcoSort AI — Kenali sampahnya sebelum membuang

[![CI](https://github.com/habibighufronhilmiy/ecosort/actions/workflows/ci.yml/badge.svg)](https://github.com/habibighufronhilmiy/ecosort/actions/workflows/ci.yml)
[![Deploy](https://img.shields.io/badge/deploy-Vercel-000000?logo=vercel)](https://ecosort-taupe.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase)](https://supabase.com)

**Demo:** https://ecosort-taupe.vercel.app · **Repo:** https://github.com/habibighufronhilmiy/ecosort · **Video:** _menyusul (YouTube Unlisted)_

## Tentang

Sampah rumah tangga sering tidak dipilah karena warga tidak yakin membedakan jenisnya, tidak tahu harus dibawa ke mana, dan tidak melihat manfaat langsung dari memilah. Peta yang ada juga sering mencampur tempat setor warga dengan fasilitas pengolahan seperti TPA.

EcoSort AI menjawab tiga hal itu dalam satu alur: **foto sampah → jenis dan panduan pembuangan → titik setor terdekat → poin yang bisa ditukar hadiah**. Dibuat untuk **IT Competition 2026 (Web Development)**, subtema **Lingkungan & Keberlanjutan**.

Tidak ada login, tidak ada kolom nama/alamat/telepon. Sesi memakai Supabase anonymous auth; foto hanya disimpan jika pengguna memberi izin.

## Fitur

| Fitur | Yang bisa dilakukan pengguna |
| --- | --- |
| **Scan sampah** | Ambil foto lewat kamera atau unggah dari galeri. |
| **Hasil AI** | Lihat kelas, confidence, panduan pembuangan, poin, dan sisa kuota harian. |
| **Koreksi** | Ganti kelas jika prediksi kurang tepat; panduan ikut berubah. |
| **Riwayat** | Buka kembali scan yang tersimpan di perangkat. |
| **Peta drop point** | Cari 49 titik: 4 tempat setor warga + 45 fasilitas referensi TPA/TPST. |
| **Leaderboard** | Peringkat anonim dengan nickname opsional. |
| **Tukar poin** | 6 reward (50–1.000 poin), kode redeem unik, riwayat penukaran. |
| **Admin** | Kelola drop point, katalog reward/stok, dan verifikasi redeem. |
| **Privasi** | Notice Gemini, consent simpan foto, dan tampilan kuota scan. |

### Tampilan

Beranda:

![Beranda EcoSort AI](docs/screenshots/landing.png)

Scan dengan notice privasi dan consent:

![Scan sampah](docs/screenshots/scan.png)

Peta drop point:

![Peta drop point](docs/screenshots/peta.png)

Katalog tukar poin:

![Tukar poin](docs/screenshots/tukar-poin.png)

## Arsitektur & cara kerja AI

```mermaid
flowchart LR
  U[Browser / Kamera] --> N[Next.js 16 di Vercel]
  N --> H[Route Handlers + Zod + Rate Limit]
  H --> S[(Supabase Postgres)]
  H --> ST[(Supabase Storage)]
  H --> AI[AI Router]
  AI --> G1[Gemini 3.5 Flash Lite]
  G1 --> G2[Gemini 3.5 Flash]
  G2 --> F[Rule-based Fallback]
  S --> R[Rewards + Redemptions]
  R --> A[Admin Verification]
```

Foto diperkecil ke 512 px/JPEG 0,85 di browser, lalu dikirim ke `POST /api/classify`. Route handler memvalidasi input, menerapkan rate limit, memanggil router AI, dan **menyimpan scan + poin di server**—client tidak punya hak tulis ke tabel poin.

Router mencoba **Gemini 3.5 Flash Lite → Gemini 3.5 Flash → fallback rule-based**. Perpindahan terjadi saat kuota habis (429), galat server, timeout, atau output tidak valid—bukan saat pemblokiran keamanan. Jika semua gagal atau confidence di bawah 0,35, UI menampilkan **“Tidak dapat dikenali”**, tidak menyimpan scan, dan tidak memberi poin.

Penukaran reward memakai RPC atomik `redeem_reward`: kunci baris reward dan profil, cek stok dan saldo, lalu potong poin, kurangi stok, dan buat kode dalam satu transaksi. Tidak ada poin minus, stok minus, atau tukar dobel.

## Tech stack

- **Framework:** Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4.
- **Data:** Supabase Postgres, Storage, anonymous auth, service role server-only, RLS.
- **Peta:** Leaflet + OpenStreetMap.
- **AI:** Vercel AI SDK (`@ai-sdk/google`), Gemini, fallback rule-based.
- **UI:** lucide-react, Motion, font editorial.
- **Pengujian:** Vitest (155 test / 33 file), ESLint, Prettier, GitHub Actions.

## Reward & poin

- 10 poin per scan berhasil; maksimal 50 scan berpoin per 24 jam.
- Katalog: donasi Rp5.000 (50), stiker (100), voucher UMKM Rp10.000 (300), tote bag (500), voucher Rp25.000 (800), sembako (1.000).
- Poin tidak bisa dicairkan menjadi uang atau e-wallet.
- Kode redeem diverifikasi admin di `/admin/redemptions`.

Detail aturan dan katalog ada di `docs/19 Katalog Reward.md`.

## Dataset & evaluasi

- **Commons:** 60 foto (10 per kelas), 52 lolos kurasi, akurasi **51/52 (98,1%)** pada dataset tersebut.
- **Field:** 6 foto HP tim di `data/dataset/field/` untuk menguji perilaku penolakan. Dua run terakhir: **2/4** foto non-sampah/campur ditolak, **2/2** objek plastik benar, **0 fallback**.
- Angka field bersifat indikatif (`n=6`) dan **bukan** akurasi lapangan.

Detail, batasan, dan confusion matrix ada di `docs/16 Evaluasi Model.md`; hasil mentah di `data/dataset/field-eval-2026-12-06.json`.

## Menjalankan lokal

Prasyarat: Node.js ≥ 20 dan proyek Supabase free tier.

```bash
npm ci
cp .env.example .env.local
# isi kredensial Supabase, IP_SALT, ADMIN_TOKEN, dan GEMINI_API_KEY
```

Jalankan migrasi di Supabase SQL Editor, **berurutan**:

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_drop_point_kind.sql`
3. `supabase/migrations/0003_harden_backend.sql`
4. `supabase/migrations/0004_rewards.sql`
5. `supabase/migrations/0005_fix_redeem_rpc.sql`

`0005` wajib setelah `0004`: ia mengganti signature `redeem_reward` dan me-reload schema cache PostgREST.

Seed:

```sql
-- supabase/seed/0001_drop_points.sql  (49 titik dari data/drop-points/national.csv)
-- supabase/seed/0002_rewards.sql      (6 reward, sinkron docs/19)
```

```bash
npm run dev
```

Buka http://localhost:3000. Jangan edit seed langsung: ubah CSV lalu jalankan `node scripts/build-drop-point-seed.mjs`.

### Environment

| Variabel | Wajib | Catatan |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | ya | `http://localhost:3000` saat lokal |
| `NEXT_PUBLIC_SUPABASE_URL` | ya | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ya | aman di client |
| `SUPABASE_SERVICE_ROLE_KEY` | ya | **server only**, jangan diekspos |
| `GEMINI_API_KEY` | tidak | tanpa ini AI memakai fallback |
| `GEMINI_MODEL_PRIMARY` | tidak | default `gemini-3.5-flash-lite` |
| `GEMINI_MODEL_FALLBACK` | tidak | default `gemini-3.5-flash` |
| `IP_SALT` | ya | salt hash rate limit |
| `ADMIN_TOKEN` | ya di production | wajib untuk CRUD admin |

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

### Akun demo

1. Buka production, isi nickname (misalnya `DemoJuri`) di `/profil`.
2. Jalankan dari laptop:

```powershell
node --env-file=.env.local scripts/seed-demo-account.mjs --nickname DemoJuri --points 500 --reset-scans
```

Script memakai service role key, jadi hanya untuk lokal. Opsi `--dry-run` mengecek tanpa menulis.

## Struktur folder

```
src/
├── app/          # route tipis: halaman (site) dan /api
├── components/   # UI bersama: ui/, layout/, result-card
├── lib/          # inti: env, db, ai router, geo, rate limit
└── features/     # modul: scan, history, map, leaderboard, rewards, admin
data/             # dataset Commons + field, CSV drop point
scripts/          # build seed, eval dataset, demo account, smoke
supabase/         # migrations + seed
docs/             # spesifikasi, handover, proposal, naskah video
tests/            # Vitest, mirror src/
```

## Admin

Halaman admin meminta `x-admin-token` (disimpan hanya di memori tab):

- `/admin/drop-points` — CRUD titik peta.
- `/admin/rewards` — tambah reward, ubah harga/stok/status.
- `/admin/redemptions` — verifikasi kode dan ubah status `fulfilled`/`cancelled`.

## Keamanan & privasi

- Service role hanya di server (`import 'server-only'`), RLS aktif di semua tabel.
- Hak tulis client ke tabel poin/scan dicabut.
- Rate limit per IP, validasi Zod, `ADMIN_TOKEN` untuk semua aksi admin.
- Tanpa nama/alamat/telepon; auth anonim.
- Foto hanya disimpan jika consent dicentang; default tidak disimpan.

## Batasan

- Akurasi field belum stabil (`n=6`); angka Commons bukan akurasi lapangan.
- Rate limit masih in-memory, belum durable.
- Admin memakai token, bukan role/session.
- Foto field yang memuat identitas sudah disamarkan; history branch utama sudah dibersihkan.

## Dokumentasi

- `docs/00 Handover.md` — status, keputusan, risiko.
- `docs/03` arsitektur, `docs/05` desain AI, `docs/06` database, `docs/07` API.
- `docs/15` Q&A & demo, `docs/16` evaluasi model, `docs/19` katalog reward.
- `docs/20` proposal lomba, `docs/21` naskah video demo.

## Tim

- Habibi — Backend, AI, Deploy (integrator)
- Rafli — Frontend & UX
- Radit — Data, Content, Docs, Testing

## Lisensi

MIT — lihat `LICENSE`. Lisensi foto dataset dirinci di `CREDITS.md`.
