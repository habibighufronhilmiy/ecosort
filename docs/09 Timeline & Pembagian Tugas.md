# 09 Timeline & Pembagian Tugas

## Tim
- **Habibi** — Backend, AI, Deploy (integrator, review & merge).
- **Rafli** — Frontend & UX.
- **Radit** — Data, Content, Docs, Testing.

## Status per 2 Desember 2026
- Backend, AI, auth, Supabase, deploy production: **selesai**.
- Frontend (layout, scan, history, map, leaderboard, admin, tentang): **selesai dan sudah merge**.
- Data seed 5 drop point terverifikasi: **selesai (PR #10)**.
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

### 2. Kurasi dataset (untuk metrik)
- Dataset 60 foto (10/kelas x 6 kelas) status `collected`.
- Periksa satu per satu apakah isi foto cocok dengan kelas.
- Hitung akurasi pada 50-60 foto, simpan confusion matrix.
- Laporkan angka apa adanya; jangan mengklaim lebih dari hasil.

### 3. Video demo (wajib lomba)
- Screen record 3-5 menit, YouTube **unlisted**.
- Alur: landing -> scan foto -> hasil AI -> koreksi -> riwayat -> peta -> leaderboard -> artikel.
- Siapkan versi cadangan jika jaringan bermasalah.

### 4. Audit akhir drop point
- Pastikan 5 drop point tampil di `/map` (bukan data dummy).
- Cek koordinat jatuh di desa/jalan yang benar (bukan pintu fasilitas; sudah dicatat di `docs/12`).
- Cek `accepted_types` sesuai sumber (tidak mengklaim B3 jika tidak ada bukti).
- Pastikan semua `verified = true` dan sumber tercatat di `docs/12` + komentar SQL.
- Opsional: tambah 1-2 titik Indramayu lain yang benar-benar ada dan punya sumber.
- Jalankan `supabase/seed/0001_drop_points.sql` di Supabase, lalu cek `/api/drop-points` = 5 item.

### 5. Finalisasi docs/data
- Update `docs/00 Handover.md` status final.
- Pastikan `CREDITS.md` mencakup dataset, library, dan AI assistant.
- Cek `README.md`: setup lokal, env, migrasi, seed.
- Pastikan repo publik dan video/live URL bisa diakses juri.

### 6. Latihan presentasi
- Bagian Radit: data, metodologi, akurasi, sumber, batas data.
- Siapkan jawaban: kenapa hanya 5 drop point, kenapa Indramayu, kenapa dataset Commons.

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