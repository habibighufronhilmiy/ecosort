# 00 Handover

## Status saat ini
- Kerangka kerja detail selesai: `docs/00`–`docs/14`, plus `docs/plan.md`.
- Aturan kerja AI: `AGENTS.md`, `CLAUDE.md`.
- Next.js 16 (TS, Tailwind 4, ESLint) terpasang; node_modules ready.
- Backend Habibi (T1–T5, T7, T10) selesai: Supabase clients, AI router, /api/classify, /api/scans, /api/drop-points, rate limit, image utils.
- Build & typecheck & tests lulus.
- Data Radit (H1) belum selesai: seed 10 drop point dummy, dataset 60 foto (10/kelas) dari Wikimedia Commons + `CREDITS.md` + script `scripts/fetch-dataset.mjs`, README setup. Sisa: kurasi foto (`collected` → `checked`), ganti seed dummy dengan data survei, push + PR.
- Belum setup Supabase project & env; frontend (Rafli) belum.
- Angka dataset tidak konsisten di dokumen: `docs/09` "30–50 foto/kelas", `docs/05` "50 foto (10/kelas)", `docs/02` "50 foto uji". Perlu keputusan Habibi sebelum masuk proposal.
- Lint masih gagal di `dev`: `src/lib/ai/router.ts:14` pakai `any` (kode Habibi, belum diperbaiki).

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
- 2026-12-01 (Radit, H1): seed drop point dummy 10 baris (`supabase/seed/0001_drop_points.sql`, semua `verified = false`, idempotent) + test `tests/data/drop-point-seed.test.ts`; README setup + seed; branch `feature/drop-point-seed`.
- Seed masih dummy: nama/koordinat placeholder di pusat kecamatan, wajib diganti data survei di H3/H4 sebelum ada yang ditandai `verified`.
- Update file ini di akhir setiap sesi yang mengubah state proyek. Commit dengan `docs: update handover`.