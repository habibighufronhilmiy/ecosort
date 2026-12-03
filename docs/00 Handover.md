# 00 Handover

## Status saat ini (2 Desember 2026)
- Semua fitur utama selesai dan live: https://ecosort-taupe.vercel.app
- Backend/AI/deploy Habibi: selesai (Supabase, auth anonim, Gemini 3.5 Flash Lite -> 3.5 Flash -> fallback, scan, history, map, leaderboard, admin, upload).
- Frontend Rafli: selesai (layout, landing, scan, history, map, leaderboard, admin, tentang).
- Data/docs Radit: 50 drop point terverifikasi (5 Indramayu + 45 TPA/TPST OSM,
  16 provinsi) + artikel edukasi selesai.
- Build, typecheck, 58 tests, lint 0 error; smoke production OK.
- Kurasi dataset + metrik selesai: 52 checked, 8 rejected, akurasi 51/52 (98,1%) pada dataset Commons. Detail di `docs/16`.
- Sisa: proposal PDF, video demo, docs final, latihan presentasi, jalankan seed
  nasional di Supabase lalu cek `/api/drop-points` dan `/map`.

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
1. Kerjakan sprint fitur di `docs/18 Feature Sprint.md` (nickname, privasi, kuota, tukar poin).
2. Kerjakan sisa revisi audit di `docs/17 Audit Revisions.md` sesuai pembagian Habibi/Rafli/Radit.
3. Radit: proposal PDF, video demo, docs final.
3. Habibi: jalankan seed nasional di Supabase + cek `/api/drop-points` & `/map`,
   test admin dengan `ADMIN_TOKEN`, rapikan status PR, Q&A teknis.
4. Semua: latihan presentasi 10 menit + Q&A 5 menit.

## Catatan sesi
- Update file ini di akhir setiap sesi yang mengubah state proyek. Commit dengan `docs: update handover`.
- 2026-12-02 (Radit, H4): validasi data & uji peta. Fallback preview `/map` tanpa Supabase sebelumnya memakai 2 titik placeholder yang sudah dihapus seed (`TPS 3R Indramayu`, `Bank Sampah Sejahtera`). Preview sekarang memakai 5 titik terverifikasi; `tests/lib/drop-points.test.ts` memastikan preview sama dengan `supabase/seed/0001_drop_points.sql` (nama, koordinat, jenis, alamat, `verified`), dan test filter/urut peta ikut memakai data asli. Branch `fix/drop-point-preview-data`.
- 2026-12-02 (Radit, task 2): kurasi dataset + metrik. 60 foto diperiksa satu per satu: 52 `checked`, 8 `rejected` (alasan di `data/dataset/README.md`). Evaluasi production `/api/classify` pada 52 foto: 51 benar (98,1%), 0 fallback, satu kesalahan `hazardous/09` diprediksi `glass`. Script `scripts/eval-dataset.mjs`, hasil mentah `data/dataset/eval-2026-12-02.json`, laporan `docs/16 Evaluasi Model.md`. Branch `feature/dataset-curation-metrics`.
- 2026-12-03 (Radit, task 3): drop point nasional. 50 titik terverifikasi di 16 provinsi (5 Indramayu dari DLH + 45 TPA/TPST bernama dari OpenStreetMap lewat Overpass API). Source of truth data/drop-points/national.csv; seed SQL dan PREVIEW_SEED_DROP_POINTS digenerate scripts/build-drop-point-seed.mjs. Test baru `tests/data/drop-point-national.test.ts` (sinkron CSV/seed/preview, bbox Indonesia, nama unik, tidak ada koordinat ganda, tidak klaim B3, bukti per baris). docs/12 dan docs/06 diperbarui. Branch feature/drop-point-national. Belum dijalankan di Supabase.
- 2026-12-03 (Habibi, audit P1/P2): client write grants dicabut, scan+poin disimpan server-side di /api/classify, fallback menjadi unknown tanpa poin, batas 50 scan/24 jam, admin token wajib, model Gemini dari env, cache hash + logging, GET drop-points try/catch, dummy seed dihapus, CI + test admin. Migration baru: supabase/migrations/0003_harden_backend.sql.
