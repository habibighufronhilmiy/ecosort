# 00 Handover

## Status saat ini (4 Desember 2026)
- Semua fitur utama selesai dan live: https://ecosort-taupe.vercel.app
- Backend/AI/deploy Habibi: selesai (Supabase, auth anonim, Gemini 3.5 Flash Lite -> 3.5 Flash -> fallback, scan, history, map, leaderboard, admin, upload). Audit P1 keamanan merge (`1eed801`, migrasi `0003`). Sprint A backend merge (`be68e76`): nickname, consent foto, `remaining_scans`.
- Sprint B backend merge (`63baa07`, `4ac57de`, `b01f0aa`): migrasi `0004_rewards.sql` + `0005_fix_redeem_rpc.sql`, RPC atomik `redeem_reward`, API `GET /api/rewards`, `POST /api/rewards/:id/redeem`, `GET /api/redemptions`, admin redemptions GET/PATCH, seed `0002_rewards.sql`. Katalog live: 6 reward (50 s/d 1.000 poin).
- Frontend Rafli: selesai (layout, landing, scan, history, map, leaderboard, admin, tentang). Audit frontend P1/P2 merge (`0346566`): state `unknown`, aksesibilitas peta, nav, `not-found`/`error`/`robots`/`sitemap`/OG, nickname di `/profil`. Sprint B rewards UI merge: `/tukar-poin`, `/tukar-poin/riwayat`, `/admin/redemptions`, `/admin/rewards`.
- Data/docs Radit: 49 titik (4 tempat setor + 45 referensi TPA/TPST, 16 provinsi).
  Audit P1 data peta merge (PR #14, `4033849`): kolom `kind`, TPA Piyungan dihapus,
  `reference` tanpa `accepted_types`, angka beranda dari data.
- B5 katalog reward **final** (4 Des): `docs/19` = `supabase/seed/0002_rewards.sql`,
  dijaga `tests/data/reward-seed.test.ts`. `docs/06`, `docs/07`, `docs/04`, `docs/15`,
  `README` sudah memuat migrasi `0004`/`0005` + seed reward.
- Build, typecheck, 155 tests (33 file), lint 0 error; smoke production OK.
- Kurasi dataset + metrik selesai: 52 checked, 8 rejected, akurasi 51/52 (98,1%) pada dataset Commons. Detail di `docs/16`.
- Dataset lapangan (6 Des 2026): 6 foto HP tim di `data/dataset/field/` + `field-manifest.csv`
  (3 bukan sampah, 1 campuran, 2 objek tunggal plastik). Script evaluasi sekarang
  menerima `--manifest` dan `--dry-run`, dan memisahkan baris yang wajib `unknown`
  dari confusion matrix. Evaluasi lapangan belum dijalankan (butuh `GEMINI_API_KEY`).
- Sisa: video demo, docs final, latihan presentasi. Dataset nasional **sudah live**:
  `/api/drop-points` mengembalikan 49 baris (4 tempat setor + 45 referensi).

## Keputusan
- Tema: Lingkungan & Keberlanjutan (klasifikasi sampah AI).
- AI: Gemini 3.5 Flash Lite -> Gemini 3.5 Flash -> rule-based fallback. Groq tidak dipakai untuk vision (free tier tidak menyediakan model vision).
- Auth: anonymous (tanpa login, tanpa PII).
- Stack: Next.js 16, TS strict, Tailwind 4, shadcn/Base UI, Supabase, Vercel.
- Struktur: feature-based (`src/features/*`).
- Reward: poin tidak bisa dicairkan; hanya voucher/merchandise/sembako/donasi. Redeem atomik lewat RPC server-only.

## Risiko terbuka
- Kuota free tier Gemini.
- Internet juri saat demo.
- Akurasi dataset Commons vs foto HP warga.
- Waktu tersisa untuk proposal/video.
- UI `/tukar-poin` + `/admin/redemptions` (B3/B4, Rafli) belum ada; API-nya sudah live.

## Next steps
1. Sprint fitur `docs/18`: backend A1/A2/A4 dan B1/B2 serta UI Sprint B selesai; notice privasi, consent foto (`saveImage`), dan indikator `remaining_scans` di `/scan` (A3/A4) ditambahkan di branch `feature/scan-privacy-quota-ui`. Sisa: sinkron manual proposal PDF & video demo.
2. Revisi audit `docs/17`: Radit P1/P2 hampir selesai; sisa menjalankan evaluasi
   foto HP (6 foto sudah masuk `data/dataset/field/`, tinggal
   `node scripts/eval-dataset.mjs --manifest data/dataset/field-manifest.csv`).
   Rafli sudah merge audit frontend; Habibi masih P1 admin token + P2 rate limit durable.
3. Radit: video demo, sinkron proposal PDF + video dengan `docs/19`, latihan presentasi.
4. Habibi: cek `/map` dan admin dengan `ADMIN_TOKEN`, Q&A teknis.
5. Semua: latihan presentasi 10 menit + Q&A 5 menit.

## Catatan sesi
- Update file ini di akhir setiap sesi yang mengubah state proyek. Commit dengan `docs: update handover`.
- 2026-12-02 (Radit, H4): validasi data & uji peta. Fallback preview `/map` tanpa Supabase sebelumnya memakai 2 titik placeholder yang sudah dihapus seed (`TPS 3R Indramayu`, `Bank Sampah Sejahtera`). Preview sekarang memakai 5 titik terverifikasi; `tests/lib/drop-points.test.ts` memastikan preview sama dengan `supabase/seed/0001_drop_points.sql` (nama, koordinat, jenis, alamat, `verified`), dan test filter/urut peta ikut memakai data asli. Branch `fix/drop-point-preview-data`.
- 2026-12-02 (Radit, task 2): kurasi dataset + metrik. 60 foto diperiksa satu per satu: 52 `checked`, 8 `rejected` (alasan di `data/dataset/README.md`). Evaluasi production `/api/classify` pada 52 foto: 51 benar (98,1%), 0 fallback, satu kesalahan `hazardous/09` diprediksi `glass`. Script `scripts/eval-dataset.mjs`, hasil mentah `data/dataset/eval-2026-12-02.json`, laporan `docs/16 Evaluasi Model.md`. Branch `feature/dataset-curation-metrics`.
- 2026-12-03 (Radit, task 3): drop point nasional. Saat itu 50 titik terverifikasi di 16 provinsi (5 Indramayu dari DLH + 45 TPA/TPST bernama dari OpenStreetMap lewat Overpass API). Source of truth data/drop-points/national.csv; seed SQL dan PREVIEW_SEED_DROP_POINTS digenerate scripts/build-drop-point-seed.mjs. Test baru `tests/data/drop-point-national.test.ts` (sinkron CSV/seed/preview, bbox Indonesia, nama unik, tidak ada koordinat ganda, tidak klaim B3, bukti per baris). docs/12 dan docs/06 diperbarui. Branch feature/drop-point-national. Belum dijalankan di Supabase.
- 2026-12-03 (Habibi, audit P1/P2): client write grants dicabut, scan+poin disimpan server-side di /api/classify, fallback menjadi unknown tanpa poin, batas 50 scan/24 jam, admin token wajib, model Gemini dari env, cache hash + logging, GET drop-points try/catch, dummy seed dihapus, CI + test admin. Migration baru: supabase/migrations/0003_harden_backend.sql.
- 2026-12-03 (Radit, audit P1): PR #14 merge. Dataset 50 -> 49 titik (TPA Piyungan dihapus karena tutup permanen); kolom `kind` memisahkan 4 `collection_point` dari 45 `reference`; baris referensi tidak lagi mengklaim `accepted_types` (ditegakkan generator + constraint `0002` + test); beranda & halaman peta menghitung angka dari data. Branch `fix/drop-point-audit-p1`.
- 2026-12-03 (Radit, revisi P2 docs): README (Groq/10 dummy dihapus, migrasi 0001-0003, seed 49), CREDITS (dataset 60 file, rincian lisensi), `docs/plan.md` (Groq/anon_id/"belum ada kode" dihapus), `docs/17` & `docs/09` disinkronkan. Sisa saat itu: LICENSE, foto HP asli, test API.
- 2026-12-03 (Radit, task 5 finalisasi): dataset nasional terverifikasi live di production (49 baris). LICENSE MIT + `license` di package.json. Dataset README dapat versi `2026-12-02` + cara reproduksi. Test API baru: `tests/app/api/classify/route.test.ts` (fallback/unknown/low-confidence tidak menyimpan atau memberi poin, limit 50, anon, input invalid, rate limit), `tests/app/api/drop-points/route.test.ts` (admin token, reference tanpa types), `tests/app/api/drop-points/[id]/route.test.ts` (PATCH/DELETE unauthorized). Vitest sekarang 99 tests / 20 file, lint 0 error, build OK. Sisa task 5: foto HP asli.
- 2026-12-04 (Habibi, Sprint B backend): migration 0004_rewards.sql + seed 0002_rewards.sql, RPC atomik redeem_reward, API GET /api/rewards, POST /api/rewards/:id/redeem, GET /api/redemptions, admin redemptions GET/PATCH. Test 118 lulus.
- 2026-12-04 (Rafli, audit P1/P2 frontend): state "Tidak dapat dikenali" untuk `unknown`/low-confidence/fallback (tanpa tombol koreksi/toast tersimpan saat tidak tersimpan, panduan kelas baru setelah koreksi), pesan pratinjau ramah pengguna, kartu lokasi peta pakai `<button>` + keyboard, tambah Artikel ke top/bottom nav + anchor footer berbeda, `not-found.tsx`, `error.tsx`, `robots.ts`, `sitemap.ts`, `opengraph-image.tsx`, dan form nickname opsional di `/profil` & `/leaderboard`. Branch `fix/audit-rafli-frontend`.
- 2026-12-04 (Radit, B5 finalisasi + QA docs): katalog reward dinyatakan final dan disinkronkan ke `supabase/seed/0002_rewards.sql` (6 reward, 50-1.000 poin, kind `donation|merchandise|voucher`). Test baru `tests/data/reward-seed.test.ts` mem-parse seed + tabel `docs/19` dan gagal kalau nama/harga/stok/kind beda, harga bukan kelipatan 50, atau seed tidak idempotent. `docs/06` ditambah tabel `rewards`/`redemptions` + RPC dan RLS-nya, `docs/07` diagram error redeem diperbaiki (RPC `INSUFFICIENT_POINTS`/`OUT_OF_STOCK` dipetakan ke `INVALID_INPUT`), `docs/04` dapat alur tukar poin, `docs/15` dapat 3 Q&A reward + angka test 131, `README` memuat migrasi `0001-0005` + seed `0002_rewards.sql`, `docs/09`/`docs/18`/`docs/00` disinkronkan. Smoke production: `/api/rewards` 200 dengan 6 item, `/api/drop-points` 200 dengan 49 baris. Branch `docs/reward-finalization`.
- 2026-12-04 (Rafli, Sprint B rewards UI): halaman `/tukar-poin` (PR #18 `feature/tukar-poin-ui`), `/tukar-poin/riwayat` (PR #19 `feature/redeem-history-ui`), `/admin/redemptions` (PR #20 `feature/admin-redemptions-ui` — verifikasi kode redeem & tandai `fulfilled`/`cancelled` dengan `x-admin-token` in-memory), serta link Tukar Poin di nav, footer, `/profil`, `/leaderboard`.
- 2026-12-04 (Habibi, rewards UI merge + E2E): PR #18 (`e0ad132`), #20 (`da0faad`), #19 (`ceca86f`) di-merge ke `dev`/`main`; #19 di-retarget ke `dev` setelah #18. Bug production `GET /api/admin/redemptions` 500 diperbaiki: join `profiles(nickname)` dibuang karena tidak ada FK `redemptions -> profiles`, fallback tampilan `Anonim #XXXXXX`; regression test ditambahkan (`c8ba176`). E2E production lolos: classify foto -> `glass` 10 poin, sisa kuota 49; redeem -> 201 + kode; admin list -> 200; PATCH `fulfilled` -> 200; riwayat user -> 200. CI `dev`/`main` success. Sisa Sprint B: `/admin/rewards` (CRUD reward + stok).
- 2026-12-04 (Habibi, B4 admin rewards): halaman `/admin/rewards` + `GET/POST /api/admin/rewards` dan `PATCH /api/admin/rewards/:id` (admin token). Form tambah/edit nama, deskripsi, harga poin, stok, jenis, mitra, aktif; tombol aktif/nonaktif tanpa hard delete agar riwayat redemption tetap utuh. Test API baru (auth, list, create, validasi, patch, 404): total 145 test / 32 file. E2E production: list 6 reward, create 201, patch stok+nonaktif 200, token salah 401, data tes dibersihkan. Branch `feature/admin-rewards-ui` (`b4e19de`).
- 2026-12-05 (Rafli, Sprint A3/A4 `/scan`): tambah notice privasi pengiriman foto ke Gemini, checkbox opt-in *"Izinkan foto disimpan untuk evaluasi"* (`saveImage`), dan indikator kuota `"Sisa scan berpoin hari ini: X/50"` dari `remaining_scans` di `ScanWorkspace`; centang item terkait di `docs/18`. Branch `feature/scan-privacy-quota-ui`.
- 2026-12-06 (Habibi, PR #22 + rilis): notice privasi Gemini, consent simpan foto, dan kuota scan live di /scan; test 147 / 32 file. Merge b640b2c, CI success. Catatan rilis: jangan fast-forward dev ke main karena SHA sama membuat Vercel hanya membuat preview; gunakan PR dev -> main atau merge --no-ff, lalu promote bila perlu. Production aktif dari deployment b640b2c. Docs 17/18/15 dirapikan (checkbox usang, checklist demo, Q&A privasi).
- 2026-12-06 (Habibi, bersihkan history): blob asli `not-waste/01` dan `02` dihapus dari seluruh history dengan `git filter-repo`, lalu versi blur di-commit ulang. `main` (`053ee47`) dan `dev` (`0cec1ff`) sudah force-push; branch `fix/field-dataset-6-photos` dihapus. Test 155 lulus, CI success, production deploy `053ee47`. Sisa risiko: ref PR #23 di GitHub masih menyimpan commit lama sampai GitHub membersihkannya.
- 2026-12-06 (Radit PR #23 + Habibi eval): 6 foto HP tim di data/dataset/field (3 bukan sampah, 1 campuran, 2 plastik) + manifest, script eval --manifest, dan test 155 / 33 file. Wajah dan plat pada 2 foto disamarkan (versi asli tetap di history). Evaluasi production 2 run: 2/4 foto non-sampah/campur ditolak, 2 bocor (not-waste/03 parfum -> glass 0,85; mixed/01 -> hazardous), 2/2 plastik benar, 0 fallback; run sebelum redaksi 3/4, jadi hasil belum stabil. Uji auth terpisah: leak parfum tetap disimpan + 10 poin. Output data/dataset/field-eval-2026-12-06.json, docs/16 dan docs/17 diperbarui. PR #23 merge dev 38852e1; release main menyusul.
- 2026-12-06 (Habibi, privasi + demo + proposal): wajah dan plat nomor pada 2 foto field disamarkan (versi asli tetap ada di git history). Evaluasi diulang 2 run setelah redaksi: 2/4 foto non-sampah/campur ditolak, 2 bocor (not-waste/03 parfum -> glass, mixed/01 -> hazardous), 2/2 plastik benar, 0 fallback; hasil belum stabil dengan n=6. Script scripts/seed-demo-account.mjs (set poin + reset scan via nickname) sudah diuji dan didokumentasikan di docs/15. Draft proposal 6 bagian ada di docs/20 Proposal Lomba.md; tinggal desain/ekspor PDF dan rekam video.
