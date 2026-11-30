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

## Empty/loading/error states
- Empty: "Belum ada riwayat scan. Yuk mulai scan!"
- Loading: spinner + teks "Mengklasifikasi...".
- Error AI: "Gagal mengklasifikasi. Coba foto ulang." (fallback tetap auto).
- Offline: tampilkan cache terakhir + pesan.