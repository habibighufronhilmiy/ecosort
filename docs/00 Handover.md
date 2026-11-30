# 00 Handover

## Status saat ini
- Kerangka kerja detail selesai: `docs/00`–`docs/14`, plus `docs/plan.md`.
- Aturan kerja AI: `AGENTS.md`, `CLAUDE.md`.
- Struktur folder awal + migrasi SQL + .env.example + README sudah dibuat.
- Belum ada kode aplikasi; belum init Next.js; belum setup Supabase project.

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
- Update file ini di akhir setiap sesi yang mengubah state proyek. Commit dengan `docs: update handover`.