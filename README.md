# EcoSort AI

Klasifikasi sampah otomatis dengan AI untuk IT Competition 2026 (Web Development), subtema Lingkungan & Keberlanjutan. Router: Gemini 3.5 Flash Lite → Gemini 3.5 Flash → fallback rule-based.

## Dokumentasi
Baca `docs/00 Handover.md` lalu `docs/13 Implementation Plan.md`. Detail fitur, API, DB, UI di `docs/`.

## Prasyarat
- Node.js ≥ 20
- Proyek Supabase (free tier)

## Setup lokal
```bash
npm ci
cp .env.example .env.local
# isi .env.local
```
Jalankan migrasi di Supabase SQL Editor, berurutan:

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_drop_point_kind.sql`
3. `supabase/migrations/0003_harden_backend.sql`

Lalu seed drop point:

```sql
-- supabase/seed/0001_drop_points.sql
```

Seed berisi 49 titik terverifikasi dari `data/drop-points/national.csv`: 4 tempat
setor warga (`kind = collection_point`) dan 45 TPA/TPST sebagai fasilitas referensi
(`kind = reference`). Seed idempotent dan aman dijalankan ulang. Jangan edit seed
langsung; ubah CSV lalu jalankan `node scripts/build-drop-point-seed.mjs`.

```bash
npm run dev
```
Buka http://localhost:3000

## Perintah
```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Dataset uji
60 foto uji (10 per kelas × 6 kelas); 52 lolos kurasi (`checked`), 8 ditolak (`rejected`).
Struktur, aturan pengambilan, alasan penolakan, dan `manifest.csv` ada di
`data/dataset/README.md`. Akurasi diukur pada 52 foto itu (`docs/16`).

## Tim
- Habibi — Backend, AI, Deploy (integrator)
- Rafli — Frontend & UX
- Radit — Data, Content, Docs, Testing

## Lisensi
MIT — lihat `LICENSE`. Foto dataset punya lisensi masing-masing, dirinci di `CREDITS.md`.