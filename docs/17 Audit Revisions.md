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
- [ ] Cabut hak tulis client Supabase:
  ```sql
  revoke insert, update, delete on public.profiles, public.scans, public.scan_feedback
  from anon, authenticated;
  ```
  Server tetap memakai service role. Pastikan RLS select tetap jalan.
- [ ] Pindahkan simpan scan + poin ke server (`/api/classify`), jangan percaya `/api/scans` dari client.
- [ ] Validasi kelas dengan `z.enum(['organic','plastic','paper','metal','glass','hazardous','unknown'])`.
- [ ] Batasi poin harian per user (mis. maks 50 scan/hari) dan jangan beri poin saat fallback/unknown.
- [ ] Ubah fallback AI: `unknown`, confidence 0, tidak disimpan, tidak diberi poin.
- [ ] `isAdmin()` menolak jika `ADMIN_TOKEN` kosong.
- [ ] Pastikan `ADMIN_TOKEN` terpasang di Vercel Production.

### P2 — AI & data
- [ ] ID model Gemini dari env (`GEMINI_MODEL_PRIMARY`, `GEMINI_MODEL_FALLBACK`).
- [ ] Prompt menyebut batas `disposal` ≤200 karakter; potong/validasi output.
- [ ] Log error per model (`console.error`) + cache hash gambar.
- [ ] Rate limit durable (Upstash/Postgres) bila waktu cukup; minimal catat limit in-memory di README.
- [ ] `GET /api/drop-points` pakai try/catch.
- [ ] Hapus `GROQ_API_KEY`/`ALT_AI_*` dari env jika tidak dipakai.
- [ ] Hapus insert 2 dummy dari migrasi; batasi `delete` seed hanya untuk nama dummy yang diketahui.

## Rafli — Frontend, UI/UX
### P1 — wajib
- [ ] Tampilkan state **“Tidak dapat dikenali”** saat `unknown`/confidence rendah; minta foto ulang.
- [ ] Jangan tampilkan tombol simpan/koreksi saat fallback tidak tersimpan.
- [ ] Setelah koreksi, ganti panduan pembuangan sesuai kelas baru (bukan teks kelas lama).
- [ ] Jangan tampilkan toast “Koreksi tersimpan” jika scan tidak tersimpan.
- [ ] Ganti pesan developer “Mode pratinjau lokal...” jadi bahasa pengguna.

### P2 — aksesibilitas & navigasi
- [ ] Kartu lokasi peta: jangan `onClick` pada `article`; pakai `button`/`role="button"` + keyboard Enter/Space.
- [ ] Bottom nav mobile: muat Tentang atau Artikel (pilih salah satu, jangan 5 item penuh).
- [ ] Top nav: tambah Artikel.
- [ ] Footer: link “Tentang Proyek”, “Metodologi AI”, “Sumber Data” harus menuju anchor berbeda atau dihapus duplikatnya.
- [ ] Tambah `not-found.tsx`, `error.tsx`, `robots.ts`, `sitemap.ts`, OG image.
- [ ] Form nickname sederhana di profil (opsional, P2).

## Radit — Data, Content, Docs, Testing
### P1 — data peta
- [ ] Audit ulang 50 titik: hapus/Nonaktifkan TPA yang sudah tutup (contoh: TPA Piyungan).
- [ ] Pisahkan **terverifikasi** (bank sampah/TPS 3R yang bisa menerima warga) vs **referensi** (TPA/TPST).
- [ ] Jangan klaim `accepted_types` per TPA tanpa bukti.
- [ ] Samakan angka beranda: jangan hardcode “5 drop point”; ambil dari data atau tulis “50 titik referensi”.
- [ ] Update `docs/12`, `docs/06`, `docs/09` dengan status verified vs reference.

### P2 — dokumentasi & evaluasi
- [ ] README: hapus Groq, “10 dummy”; sesuaikan dengan router Gemini + seed 50.
- [ ] CREDITS: samakan jumlah dataset (50 vs 60).
- [ ] `docs/plan.md`: hapus Groq/anon_id/“belum ada kode”.
- [ ] Tambah `LICENSE`.
- [ ] Dataset: tambah foto HP asli, objek campuran, dan bukan sampah; tulis cara reproduksi + versi.
- [ ] Tambah test API untuk poin, fallback, admin, dan akses tidak sah (koordinasi dengan Habibi).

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