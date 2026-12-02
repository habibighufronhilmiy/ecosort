# 09 Timeline & Pembagian Tugas

## Tim
- **Habibi** — Backend, AI, Deploy (integrator, review & merge).
- **Rafli** — Frontend & UX.
- **Radit** — Data, Content, Docs, Testing.

## Hari (detail)

### H1 — Setup & Fondasi
- **Habibi**
  - Init repo GitHub (public) + branch `main`/`dev`.
  - Init Next.js 16 + TS strict + Tailwind 4 + shadcn/Base UI.
  - Setup Supabase project + migration `0001_init.sql` + RLS.
  - Anonymous auth flow + `.env.example`.
  - README awal.
- **Rafli**
  - Layout app (root layout, nav, footer).
  - Landing page (`/`) hero + CTA.
  - Komponen UI dasar (Button, Card, Input, Toast).
- **Radit**
  - Kumpulkan 10 foto/kelas (60 foto total untuk 6 kelas; dataset scan).
  - Seed 5–10 drop point (Indramayu) SQL.
  - Draft README & struktur docs.

### H2 — AI Router & Scan UI
- **Habibi**
  - AI router (Gemini → Groq → fallback) + Zod schemas.
  - `/api/classify` + rate limit + cache (hash gambar).
  - Resize gambar (512px) helper.
- **Rafli**
  - Scan page (`/scan`) kamera/upload + preview.
  - Komponen ResultCard (kelas, confidence, advice).
  - Loading/error states.
- **Radit**
  - Halaman `/tentang` (metodologi, sumber, kredit).
  - Artikel edukasi (cara pilah, daur ulang) static.

### H3 — Poin, Riwayat, Peta
- **Habibi**
  - `/api/scans` + `/api/scans/:id` + poin logic.
  - Integrasi API ke frontend (fetch client).
- **Rafli**
  - History page (`/history`) list scan.
  - Koreksi opsional di ResultCard.
- **Radit**
  - Peta drop point (`/map`) Leaflet + OSM + filter. *(dikerjakan Rafli di PR #5)*
  - Seed data drop point verified. *(selesai: 5 titik, lihat `docs/12`)*

### H4 — Admin & Leaderboard
- **Habibi**
  - `/api/drop-points` CRUD + admin guard.
  - Leaderboard query (agregasi points).
- **Rafli**
  - Admin UI drop points (`/admin/drop-points`).
  - Leaderboard page (`/leaderboard`) top 10.
- **Radit**
  - Data drop point lengkap (nama, koordinat, jenis, alamat). *(selesai: 5 titik terverifikasi, sumber di `docs/12`)*
  - Validasi data & uji peta. *(selesai: preview `/map` disamakan dengan seed, parity test di `tests/lib/drop-points.test.ts`)*

### H5 — Deploy & Polish
- **Habibi**
  - Deploy staging Vercel + env + test incognito.
  - Monitoring error & performa.
- **Rafli**
  - Polish UI mobile + a11y (kontras, focus, touch target).
  - Responsive final.
- **Radit**
  - Testing fungsional (semua fitur utama) + bug list.
  - Video demo cadangan (screen record).

### H6 — Production & Docs
- **Habibi**
  - Deploy production + README final + .env.example final.
  - Smoke test production.
- **Rafli**
  - Final UI polish + empty states.
- **Radit**
  - Proposal PDF (6 bagian) + metrik model.
  - CREDITS.md & THIRD_PARTY_NOTICES.md.

### H7 — Presentasi & Q&A
- **Semua**
  - Latihan presentasi (10 menit) + demo (5 menit) + Q&A.
- **Habibi**
  - Q&A teknis (arsitektur, AI router, keamanan, scaling).
- **Rafli**
  - Demo UI happy path.
- **Radit**
  - Data & metodologi (akurasi, sumber).

## Aturan tim
- Branch `feature/<nama>` dari `dev`; PR ke `dev`; merge ke `main` hanya oleh Habibi setelah approval.
- Tidak tambah fitur baru setelah H5.
- Daily sync 15 menit; review bersama H6.
- Semua anggota paham source code (Q&A 20%).