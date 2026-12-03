# 09 Timeline & Pembagian Tugas

## Tim
- **Habibi** — Backend, AI, Deploy (integrator, review & merge).
- **Rafli** — Frontend & UX.
- **Radit** — Data, Content, Docs, Testing.

## Status per 2 Desember 2026
- Backend, AI, auth, Supabase, deploy production: **selesai**.
- Frontend (layout, scan, history, map, leaderboard, admin, tentang): **selesai dan sudah merge**.
- Data seed 5 drop point terverifikasi Indramayu: PR #10.
- **Drop point nasional (3 Des 2026): 49 titik terverifikasi di 16 provinsi**, dari
  `data/drop-points/national.csv` (4 DLH Indramayu + 45 TPA/TPST OSM). Dipisah jadi
  4 `collection_point` dan 45 `reference` sesuai audit P1. Seed SQL dan preview
  digenerate oleh `scripts/build-drop-point-seed.mjs`; detail di `docs/12`.
- Artikel edukasi: **selesai (PR #9)**.
- Production: https://ecosort-taupe.vercel.app (Gemini 3.5 Flash Lite -> 3.5 Flash -> fallback).

## Sisa task Radit (prioritas)

### 1. Proposal PDF (wajib lomba)
Format PDF, 6 bagian:
1. Pendahuluan (latar belakang & identifikasi masalah).
2. Solusi & nilai inovasi.
3. Target pengguna & fitur utama.
4. Arsitektur sistem & spesifikasi teknologi.
5. Petunjuk penggunaan & hasil implementasi.
6. Potensi pengembangan + daftar pustaka.

Tambahkan:
- Metrik model/akurasi (dataset 60 foto, 10/kelas).
- Catatan bahwa dataset Commons bukan foto HP warga (batas evaluasi).
- Sumber drop point (DLH Indramayu, OSM) dan batas `verified`.
- Screenshot produk.

### 2. Kurasi dataset (untuk metrik) *(selesai)*
- Dataset 60 foto (10/kelas x 6 kelas): **52 `checked`, 8 `rejected`**. Alasan
  penolakan ada di `data/dataset/README.md`.
- Akurasi diukur pada 52 foto: **51/52 benar (98,1%)**, 0 fallback.
- Confusion matrix dan batas evaluasi ada di `docs/16 Evaluasi Model.md`.
- Angka wajib dilaporkan apa adanya: ini dataset Commons, bukan foto HP warga.

### 3. Video demo (wajib lomba)
- Screen record 3-5 menit, YouTube **unlisted**.
- Alur: landing -> scan foto -> hasil AI -> koreksi -> riwayat -> peta -> leaderboard -> artikel.
- Siapkan versi cadangan jika jaringan bermasalah.

### 4. Ekspansi + audit drop point nasional
Target: **30-50 titik terverifikasi**. **Selesai 3 Des 2026:** 49 titik, 16 provinsi.

- Source of truth `data/drop-points/national.csv`; seed & preview digenerate oleh
  `scripts/build-drop-point-seed.mjs`.
- 4 titik Indramayu (DLH) ber-`kind = collection_point` + 45 TPA/TPST bernama dari
  OpenStreetMap (Overpass API) ber-`kind = reference`.
- Audit P1 (3 Des 2026):
  - TPA Piyungan dihapus: tutup permanen Maret 2024, berhenti total Januari 2026.
  - TPA/TPST tidak lagi mengklaim `accepted_types`; hanya 4 tempat setor yang punya.
  - Migrasi `0002_drop_point_kind.sql` + UI peta memisahkan "Tempat setor" dan
    "Fasilitas referensi".
  - Angka beranda dihitung dari data (`collection_point`), bukan hardcode 5.
- Test `tests/data/drop-point-national.test.ts`: jumlah, provinsi, nama unik,
  bbox Indonesia, koordinat ganda, class valid, tidak klaim B3, bukti per baris,
  `reference` tanpa `accepted_types`, Piyungan tidak ada, dan sinkron CSV ↔ seed ↔
  preview.
- `docs/12` sudah diperbarui dengan tabel sumber, cara kurasi, dan batas data.
- Sisa (butuh DB): jalankan migrasi `0002` + seed di Supabase, cek
  `/api/drop-points` dan `/map`.

Sumber data:
- OpenStreetMap via Overpass API: `amenity=recycling`, `recycling_type=centre`, `landuse=landfill`, `waste_transfer_station`.
- DLH/SIPSN tiap daerah, direktori bank sampah, berita resmi pemerintah.
- Jangan import titik tanpa nama + koordinat + sumber yang bisa dibuka.

Aturan validasi per titik:
- Nama fasilitas jelas.
- Alamat minimal desa/kelurahan + kecamatan/kota.
- Koordinat jatuh di lokasi yang benar (bukan pusat kota asal).
- `accepted_types` hanya yang didukung sumber.
- `verified = true` hanya jika ada sumber (URL/berita/OSM).
- Simpan `source_url` + catatan bukti di `docs/12`.

Catatan: kualitas > jumlah. Lebih baik 30 titik valid daripada 100 titik asal-asalan.

### 5. Finalisasi docs/data
- Update `docs/00 Handover.md` status final.
- Pastikan `CREDITS.md` mencakup dataset, library, dan AI assistant.
- Cek `README.md`: setup lokal, env, migrasi, seed.
- Pastikan repo publik dan video/live URL bisa diakses juri.

### 6. Latihan presentasi
- Bagian Radit: data, metodologi, akurasi, sumber, batas data.
- Siapkan jawaban: kenapa tempat setor hanya sedikit, kenapa TPA dipisah sebagai
  referensi, kenapa Indramayu, kenapa dataset Commons.

## Riwayat task (selesai)
- H1: dataset + seed awal.
- H2: artikel edukasi.
- H3: validasi seed drop point.
- H4: data drop point lengkap.
- H5: testing fungsional + video demo awal.
- H6: proposal + credits.
- H7: presentasi.

## Aturan tim
- Branch `feature/<nama>` dari `dev`; PR ke `dev`; merge ke `main` hanya oleh Habibi setelah approval.
- Tidak tambah fitur baru setelah H5.
- Semua anggota paham source code (Q&A 20%).