# 02 PRD

## Fitur (prioritas)

### F1 — Scan & Klasifikasi (P0)
- User ambil foto (kamera) atau upload file.
- Sistem klasifikasi otomatis: Organik, Plastik, Kertas, Logam, Kaca, B3.
- Tampilkan kelas + confidence + panduan pembuangan + dampak.
- Poin otomatis diberikan setelah scan valid.

### F2 — Koreksi Opsional (P1)
- Jika user tidak setuju hasil, bisa koreksi kelas.
- Simpan feedback (active learning).

### F3 — Riwayat Scan (P0)
- Daftar scan user (tanggal, kelas, foto, poin).

### F4 — Peta Drop Point (P0)
- Peta (Leaflet + OSM) dengan marker drop point.
- Filter berdasarkan jenis sampah diterima.
- Detail drop point (nama, alamat, jenis).

### F5 — Admin Drop Point (P1)
- CRUD drop point (nama, koordinat, jenis diterima, alamat, verified).

### F6 — Leaderboard (P1)
- Top user berdasarkan poin.
- Nickname anonymous.

### F7 — Artikel Edukasi (P2)
- Halaman statis: cara pilah, daur ulang, dampak.

### F8 — Challenge Mingguan (P2, opsional)
- Target scan jenis tertentu; badge jika selesai.

## User stories
- Sebagai warga, saya ingin memfoto sampah agar tahu cara membuangnya.
- Sebagai warga, saya ingin menemukan drop point terdekat.
- Sebagai admin, saya ingin mengelola data drop point.

## Acceptance criteria
- Scan menghasilkan kelas + confidence + advice dalam <5s.
- Fallback otomatis jika AI gagal (tidak ada error mentah ke user).
- Peta menampilkan minimal 1 drop point seed.
- Leaderboard menampilkan top 10.
- Semua fitur utama responsive.