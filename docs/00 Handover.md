# 00 Handover

## Status saat ini (2 Desember 2026)
- Semua fitur utama selesai dan live: https://ecosort-taupe.vercel.app
- Backend/AI/deploy Habibi: selesai (Supabase, auth anonim, Gemini 3.5 Flash Lite -> 3.5 Flash -> fallback, scan, history, map, leaderboard, admin, upload).
- Frontend Rafli: selesai (layout, landing, scan, history, map, leaderboard, admin, tentang).
- Data/docs Radit: seed 5 drop point terverifikasi + artikel edukasi selesai.
- Build, typecheck, 57 tests, lint 0 error; smoke production OK.
- Kurasi dataset + metrik selesai: 52 checked, 8 rejected, akurasi 51/52 (98,1%) pada dataset Commons. Detail di `docs/16`.
- Sisa: proposal PDF, video demo, docs final, latihan presentasi.

## Keputusan
- Tema: Lingkungan & Keberlanjutan (klasifikasi sampah AI).
- AI: Gemini 3.5 Flash Lite -> Gemini 3.5 Flash -> rule-based fallback. Groq tidak dipakai untuk vision (free tier tidak menyediakan model vision).
- Auth: anonymous (tanpa login, tanpa PII).
- Stack: Next.js 16, TS strict, Tailwind 4, shadcn/Base UI, Supabase, Vercel.
- Struktur: feature-based (`src/features/*`).

## Risiko terbuka
- Kuota free tier Gemini.
- Internet juri saat demo.
- Akurasi dataset Commons vs foto HP warga.
- Waktu tersisa untuk proposal/video.

## Next steps
1. Radit: proposal PDF, video demo, kurasi dataset + metrik, docs final.
2. Habibi: test admin dengan `ADMIN_TOKEN`, rapikan status PR, Q&A teknis.
3. Semua: latihan presentasi 10 menit + Q&A 5 menit.

## Catatan sesi
- Update file ini di akhir setiap sesi yang mengubah state proyek. Commit dengan `docs: update handover`.
- 2026-12-02 (Radit, H4): validasi data & uji peta. Fallback preview `/map` tanpa Supabase sebelumnya memakai 2 titik placeholder yang sudah dihapus seed (`TPS 3R Indramayu`, `Bank Sampah Sejahtera`). Preview sekarang memakai 5 titik terverifikasi; `tests/lib/drop-points.test.ts` memastikan preview sama dengan `supabase/seed/0001_drop_points.sql` (nama, koordinat, jenis, alamat, `verified`), dan test filter/urut peta ikut memakai data asli. Branch `fix/drop-point-preview-data`.
- 2026-12-02 (Radit, task 2): kurasi dataset + metrik. 60 foto diperiksa satu per satu: 52 `checked`, 8 `rejected` (alasan di `data/dataset/README.md`). Evaluasi production `/api/classify` pada 52 foto: 51 benar (98,1%), 0 fallback, satu kesalahan `hazardous/09` diprediksi `glass`. Script `scripts/eval-dataset.mjs`, hasil mentah `data/dataset/eval-2026-12-02.json`, laporan `docs/16 Evaluasi Model.md`. Branch `feature/dataset-curation-metrics`.