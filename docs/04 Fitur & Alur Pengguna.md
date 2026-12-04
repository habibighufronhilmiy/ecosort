# 04 Fitur & Alur Pengguna

## Alur: Scan sampah
1. User buka `/scan`.
2. Pilih kamera atau upload foto.
3. Preview foto → klik "Klasifikasi".
4. Loading state (skeleton/spinner).
5. Result card: kelas, confidence badge, panduan, poin.
6. (Opsional) tombol "Koreksi" → pilih kelas lain → simpan.
7. Tombol "Simpan ke riwayat" (otomatis) → redirect `/history`.

## Alur: Cari drop point
1. User buka `/map`.
2. Peta menampilkan marker drop point.
3. Filter jenis sampah.
4. Klik marker → detail (nama, alamat, jenis diterima).
5. (Opsional) "Drop point terdekat" berdasarkan lokasi user.

## Alur: Leaderboard
1. User buka `/leaderboard`.
2. Top 10 berdasarkan poin + nickname.

## Alur: Admin
1. Admin buka `/admin/drop-points`.
2. Tambah/edit/hapus drop point.
3. Verifikasi drop point.

## Alur: Tukar poin (Sprint B)
1. User buka `/tukar-poin` → lihat saldo poin + katalog (`GET /api/rewards`).
2. Klik reward → modal "Tukar X poin?".
3. Konfirmasi → `POST /api/rewards/:id/redeem` → tampil kode + status `pending`.
4. Riwayat di `/tukar-poin/riwayat` (`GET /api/redemptions`).
5. Admin menandai `fulfilled`/`cancelled` di `/admin/redemptions`.
6. Poin/stok hanya berubah di server lewat RPC atomik; kalau gagal tidak ada yang
   terpotong.

Catatan: UI `/tukar-poin` dan `/admin/redemptions` masih B3/B4 (Rafli). Yang sudah
live hari ini cuma API-nya (`/api/rewards` mengembalikan 6 reward).

## Empty/loading/error states
- Empty: "Belum ada riwayat scan. Yuk mulai scan!"
- Loading: spinner + teks "Mengklasifikasi...".
- Error AI: "Gagal mengklasifikasi. Coba foto ulang." (fallback tetap auto).
- Offline: tampilkan cache terakhir + pesan.