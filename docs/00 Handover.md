# 00 Handover

## Status saat ini
- Kerangka kerja detail selesai: `docs/00`–`docs/14`, plus `docs/plan.md`.
- Aturan kerja AI: `AGENTS.md`, `CLAUDE.md`.
- Next.js 16 (TS, Tailwind 4, ESLint) terpasang; node_modules ready.
- Backend Habibi (T1–T5, T7, T10) selesai: Supabase clients, AI router, /api/classify, /api/scans, /api/drop-points, rate limit, image utils.
- Data Radit: seed 5 drop point Indramayu terverifikasi (TPA Pecuk, Bank Sampah Induk Berlian, Bank Sampah Jambangan Jaya, Bank Sampah Bumi Indramayu Lestari, TPS 3R Desa Ilir). Sumber dan batas akurasi di `docs/12`. Dataset foto 60/kelas (360 total) via Wikimedia Commons.
- Build & typecheck & tests lulus.
- Dataset 60 foto (10/kelas) dari Wikimedia Commons + `CREDITS.md` + `scripts/fetch-dataset.mjs`; foto sengaja tidak di-commit (~14 MB), diunduh ulang lewat script. Sisa: kurasi foto (`collected` → `checked`).
- Belum setup Supabase project & env; frontend (Rafli) belum.

## Keputusan
- Tema: Lingkungan & Keberlanjutan (klasifikasi sampah AI).
- AI: router Gemini → Groq → rule-based fallback (SiagaKU-style).
- Auth: anonymous (tanpa login, tanpa PII).
- Stack: Next.js 16, TS strict, Tailwind 4, shadcn/Base UI, Supabase, Vercel.
- Struktur: feature-based (`src/features/*`).

## Risiko terbuka
- Rate limit free tier Gemini/Groq.
- Internet juri lemah saat demo.
- Akurasi klasifikasi sampah.
- Scope creep dalam 7 hari.

## Next steps (urut)
1. Init Next.js 16 + dependencies + git (main/dev).
2. Setup Supabase project + migrations + anonymous auth.
3. Implement AI router + `/api/classify`.
4. Scan page + result card + poin + riwayat.
5. Peta drop point + admin CRUD.
6. Leaderboard + koreksi opsional.
7. Deploy staging → production + test incognito.
8. Proposal PDF + video demo + latihan presentasi.

## Catatan sesi
- 2026-12-01 (Radit, H1): dataset 60 foto (10/kelas) diunduh dari Wikimedia Commons via `scripts/fetch-dataset.mjs` — filter lisensi bebas + judul + dedupe; `CREDITS.md` dibuat dengan kredit per file; foto TIDAK di-commit (`.gitignore`, ~14 MB), diunduh ulang lewat script.
- 2026-12-01 (Radit, H1): seed drop point dummy 10 baris + test; README setup + seed; branch `feature/drop-point-seed` (sudah merge ke `dev` lewat PR #1).
- 2026-12-01 (Radit, H3/H4): seed dummy diganti 5 titik terverifikasi di branch `feature/drop-point-verified`. Bukti per titik + batas akurasi pin ada di `docs/12`; test `tests/data/drop-point-seed.test.ts` menjaga setiap baris `verified` punya sumber dan tidak ada klaim B3.
- Kandidat TPS 3R (Lamarantarung, Linggajati, Arahan Kidul, Sukasari, Langut) belum masuk seed karena di berita DLH statusnya baru "diusulkan dibangun".
- 2026-12-02 (Radit, H4): validasi data & uji peta. `PREVIEW_SEED_DROP_POINTS` (fallback `/map` tanpa Supabase) diganti dari 2 placeholder yang sudah dihapus seed menjadi 5 titik terverifikasi; `tests/lib/drop-points.test.ts` menjaga preview tetap sama dengan `supabase/seed/0001_drop_points.sql`; test filter/urut peta ikut memakai data asli. Branch `fix/drop-point-preview-data`.
- Update file ini di akhir setiap sesi yang mengubah state proyek. Commit dengan `docs: update handover`.