# 21 Naskah Video Demo

Target: video 3 menit, 1080p, YouTube unlisted. Rekaman layar + voice-over.  
Siapkan akun demo lebih dulu (lihat `docs/15`, bagian “Menyiapkan akun demo”).

## Checklist sebelum merekam
- Gunakan tab bersih/incognito, zoom browser 110–125%.
- Saldo poin sudah 500 dan kuota 50/50.
- Foto botol plastik sudah ada di galeri; jangan andalkan kamera ruangan.
- `ADMIN_TOKEN` sudah disiapkan, tetapi **jangan terlihat di layar** saat diketik.
- Matikan notifikasi, Slack/WhatsApp, dan kursor yang berkedip berlebihan.
- Rekam 2 take: satu tanpa suara untuk cadangan, satu dengan voice-over.

## Timeline

### 0:00–0:15 — Pembuka
**Layar:** landing page, perlahan scroll ke bagian masalah.  
**Narasi:** “Sampah rumah tangga sering tidak dipilah karena warga tidak yakin jenisnya, tidak tahu harus dibawa ke mana, dan tidak melihat manfaat langsung. EcoSort AI menyatukan ketiganya.”

### 0:15–0:35 — Scan
**Layar:** `/scan`, tunjukkan notice privasi dan checkbox consent (biarkan tidak dicentang), unggah foto botol plastik.  
**Narasi:** “Foto dikirim ke Gemini hanya untuk klasifikasi. Default-nya tidak disimpan. Setiap scan memberi poin, dengan batas 50 scan berpoin per hari.”

### 0:35–1:05 — Hasil dan koreksi
**Layar:** hasil `Plastik`, confidence, panduan pembuangan, poin +10, sisa kuota 49/50. Klik Koreksi, pilih kelas lain, tunjukkan panduan berubah.  
**Narasi:** “Kalau prediksi kurang tepat, pengguna bisa mengoreksi. Panduan ikut berubah, dan koreksi tidak dipakai melatih model secara otomatis.”

### 1:05–1:20 — Riwayat
**Layar:** `/riwayat`, buka salah satu scan.  
**Narasi:** “Semua scan tersimpan di riwayat perangkat, tanpa nama, alamat, atau nomor telepon.”

### 1:20–1:45 — Peta
**Layar:** `/map`, cari “Indramayu”, buka satu tempat setor, nyalakan filter fasilitas referensi.  
**Narasi:** “Ada 49 titik: 4 tempat setor warga dan 45 fasilitas referensi TPA/TPST. Kami tidak mengklaim TPA bisa menerima sampah warga.”

### 1:45–2:00 — Nickname dan leaderboard
**Layar:** `/profil`, isi nickname, lalu `/leaderboard`.  
**Narasi:** “Nickname opsional membuat leaderboard lebih hidup tanpa mengorbankan anonimitas.”

### 2:00–2:30 — Tukar poin
**Layar:** `/tukar-poin`, tunjukkan saldo 500, pilih voucher 300 poin, modal konfirmasi, hasil kode redeem.  
**Narasi:** “Penukaran berjalan atomik di server: poin dan stok tidak bisa minus, dan satu kode tidak bisa dipakai dua kali.”

### 2:30–2:50 — Admin
**Layar:** `/admin/redemptions`, masukkan token (tutupi layar saat mengetik), cari kode, tandai `fulfilled`.  
**Narasi:** “Admin memverifikasi kode dan menandai serah terima. Katalog reward dan stok juga bisa dikelola dari panel admin.”

### 2:50–3:00 — Penutup
**Layar:** landing page atau halaman tentang.  
**Narasi:** “EcoSort AI membuat memilah sampah lebih mudah, terarah, dan bermanfaat. Live demo dan kode tersedia di deskripsi.”

## Kalimat cadangan
- Jika AI gagal: “Sistem menampilkan ‘Tidak dapat dikenali’ dan tidak memberi poin — ini perilaku yang disengaja.”
- Jika redeem gagal karena stok: “Stok habis ditolak dengan pesan jelas; tidak ada poin yang terpotong.”
- Jika internet lambat: potong bagian peta, langsung ke redeem dan admin.

## Setelah rekaman
- Upload YouTube sebagai **unlisted**, bukan private.
- Cantumkan link live demo dan repo di deskripsi.
- Tempel link video ke `docs/10` atau dokumen submission.
