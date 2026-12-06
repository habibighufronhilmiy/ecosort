# 17 Audit Revisions

Sumber: `Audit EcoSort AI.pdf` (3 Des 2026, commit `0f493e1`).
Tujuan: membagi revisi sesuai ownership di `AGENTS.md`, dengan urutan kerja yang aman.

## Prinsip urutan
1. Keamanan data & poin.
2. Kebenaran AI/fallback dan koreksi.
3. Kebersihan data peta dan klaim publik.
4. UI/UX, dokumentasi, CI, lalu final check.

## Habibi — Backend, AI, Deploy, Security
### P1 — wajib sebelum penjurian
- [x] Cabut hak tulis client Supabase:
  ```sql
  revoke insert, update, delete on public.profiles, public.scans, public.scan_feedback
  from anon, authenticated;
  ```
  Server tetap memakai service role. Pastikan RLS select tetap jalan.
- [x] Pindahkan simpan scan + poin ke server (`/api/classify`), jangan percaya `/api/scans` dari client.
- [x] Validasi kelas dengan `z.enum([...])` termasuk `unknown`.
- [x] Batasi poin harian per user (50 scan/24 jam) dan jangan beri poin saat fallback/unknown.
- [x] Ubah fallback AI: `unknown`, confidence 0, tidak disimpan, tidak diberi poin.
- [x] `isAdmin()` menolak jika `ADMIN_TOKEN` kosong (shared `admin-auth.ts` + test).
- [x] Pastikan `ADMIN_TOKEN` terpasang di Vercel Production (aksi manual, terpasang 4 Des).

### P2 — AI & data
- [x] ID model Gemini dari env (`GEMINI_MODEL_PRIMARY`, `GEMINI_MODEL_FALLBACK`).
- [x] Prompt menyebut batas `disposal` ≤200 karakter; potong/validasi output.
- [x] Log error per model (`console.error`) + cache hash gambar.
- [ ] Rate limit durable (Upstash/Postgres) belum; saat ini in-memory. Opsional, bukan blocker demo.
- [x] `GET /api/drop-points` pakai try/catch.
- [x] Hapus `GROQ_API_KEY`/`ALT_AI_*` dari env.
- [x] Hapus dependency `@ai-sdk/groq` dari `package.json` (sudah tidak ada).
- [x] Hapus insert 2 dummy dari migrasi; batasi `delete` seed hanya untuk nama dummy yang diketahui.

## Rafli — Frontend, UI/UX
### P1 — wajib
- [x] Tampilkan state **“Tidak dapat dikenali”** saat `unknown`/confidence rendah; minta foto ulang.
- [x] Jangan tampilkan tombol simpan/koreksi saat fallback tidak tersimpan.
- [x] Setelah koreksi, ganti panduan pembuangan sesuai kelas baru (bukan teks kelas lama).
- [x] Jangan tampilkan toast “Koreksi tersimpan” jika scan tidak tersimpan.
- [x] Ganti pesan developer “Mode pratinjau lokal...” jadi bahasa pengguna.

### P2 — aksesibilitas & navigasi
- [x] Kartu lokasi peta: jangan `onClick` pada `article`; pakai `button`/`role="button"` + keyboard Enter/Space.
- [x] Bottom nav mobile: muat Tentang atau Artikel (pilih salah satu, jangan 5 item penuh).
- [x] Top nav: tambah Artikel.
- [x] Footer: link “Tentang Proyek”, “Metodologi AI”, “Sumber Data” harus menuju anchor berbeda atau dihapus duplikatnya.
- [x] Tambah `not-found.tsx`, `error.tsx`, `robots.ts`, `sitemap.ts`, OG image.
- [x] Form nickname sederhana di profil (opsional, P2).

## Radit — Data, Content, Docs, Testing
### P1 — data peta
- [x] Audit ulang dataset: TPA Piyungan dihapus (tutup permanen Maret 2024). Dataset jadi 49 titik.
- [x] Pisahkan **terverifikasi** 4 tempat setor (bank sampah/TPS 3R) vs **referensi** 45 TPA/TPST via kolom `kind`.
- [x] Jangan klaim `accepted_types` per TPA tanpa bukti: baris `reference` wajib kosong, ditegakkan di generator, constraint DB, dan test.
- [x] Samakan angka beranda: dihitung dari `PREVIEW_SEED_DROP_POINTS` (4 tempat setor + 45 referensi), bukan hardcode.
- [x] Update `docs/12`, `docs/06`, `docs/09`, `docs/15` dengan status verified vs reference.
- [x] Migrasi `0002_drop_point_kind.sql` + PR #14 (merge `4033849`).

### P2 — dokumentasi & evaluasi
- [x] README: hapus Groq, “10 dummy”; sesuaikan dengan router Gemini + seed 49.
- [x] CREDITS: samakan jumlah dataset (60 file, 52 checked/8 rejected) + rincian lisensi.
- [x] `docs/plan.md`: hapus Groq/anon_id/“belum ada kode”.
- [x] Tambah `LICENSE` (MIT) + `license` di `package.json`.
- [x] Dataset: cara reproduksi (`scripts/fetch-dataset.mjs`) + versi (`2026-12-02`) di `data/dataset/README.md`.
- [x] Dataset: tambah foto HP asli, objek campuran, dan bukan sampah (butuh foto nyata dari tim).
  Selesai (6 Des 2026): 6 foto HP tim masuk `data/dataset/field/` (3 bukan sampah,
  1 campuran, 2 objek tunggal plastik). Evaluasi production (2 run, setelah wajah/plat disamarkan): 2/4 foto
  non-sampah/campur ditolak, 2 bocor (`not-waste/03` parfum -> `glass`, `mixed/01` ->
  `hazardous`), 2/2 plastik benar, 0 fallback. Hasil di `data/dataset/field-eval-2026-12-06.json` dan `docs/16`.
- [x] Test API poin/fallback/admin/akses tidak sah: `tests/app/api/**` (classify, drop-points, drop-points/:id).

## Urutan merge
1. Habibi: security SQL + server-side scan/points + fallback unknown + admin token.
2. Rafli: UI unknown/fallback + koreksi + aksesibilitas.
3. Habibi + Radit: data peta + angka beranda + docs.
4. Radit: dataset/tests/docs final.
5. Habibi: CI + build/typecheck/test + deploy final.

## Acceptance criteria
- Client anon tidak bisa insert/update/delete tabel poin.
- Scan palsu tanpa foto tidak memberi poin.
- Fallback tidak menampilkan kelas palsu dan tidak memberi poin.
- Koreksi mengganti panduan sesuai kelas baru.
- Admin API menolak jika `ADMIN_TOKEN` kosong.
- Peta tidak mengklaim TPA tutup sebagai titik setor terverifikasi.
- README/CREDITS/docs tidak memuat informasi lama.
- CI hijau + build lulus.