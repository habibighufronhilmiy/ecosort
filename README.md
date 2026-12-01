# EcoSort AI

Klasifikasi sampah otomatis dengan AI (Gemini → Groq → fallback) untuk IT Competition 2026 (Web Development), subtema Lingkungan & Keberlanjutan.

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
Jalankan migrasi `supabase/migrations/0001_init.sql` via Supabase SQL Editor, lalu seed drop point:

```sql
-- supabase/seed/0001_drop_points.sql
```

Seed berisi 10 drop point dummy di Kabupaten Indramayu (`verified = false`) dan aman dijalankan ulang. Lihat `supabase/seed/0001_drop_points.sql`.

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
60 foto uji (10 per kelas × 6 kelas) untuk eval akurasi: struktur, aturan pengambilan, dan `manifest.csv` ada di `data/dataset/README.md`.

## Tim
- Habibi — Backend, AI, Deploy (integrator)
- Rafli — Frontend & UX
- Radit — Data, Content, Docs, Testing