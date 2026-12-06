# EcoSort AI

**Klasifikasi sampah berbasis AI, panduan pembuangan, peta drop point, dan insentif poin**

IT Competition 2026 — Web Development  
Tim: Habibi Ghufron Hilmiy (backend, AI, deploy), Rafli (frontend, UX), Radit (data, konten, QA)

- Live demo: https://ecosort-taupe.vercel.app
- Repositori: https://github.com/habibighufronhilmiy/ecosort
- Video demo: [tautan YouTube unlisted]

---

## 1. Pendahuluan

Sampah rumah tangga sering dibuang tanpa dipilah karena warga tidak yakin membedakan jenisnya, tidak tahu ke mana membawanya, dan tidak melihat manfaat langsung dari memilah. Data peta yang ada juga sering mencampur “tempat setor warga” dengan “fasilitas pengolahan” seperti TPA, sehingga informasi terasa lengkap tetapi tidak bisa ditindaklanjuti.

EcoSort AI menjawab tiga hambatan itu dalam satu alur: pengguna memotret sampah, AI menyebut jenis dan cara membuangnya, pengguna melihat titik setor terdekat, lalu mendapat poin yang bisa ditukar dengan hadiah nyata. Aplikasi dirancang gratis, tanpa login, dan tetap berguna ketika layanan AI gagal.

## 2. Solusi dan nilai inovasi

**Klasifikasi otomatis dengan fallback yang jujur.** Foto dikirim ke Gemini untuk diklasifikasi. Jika model gagal, input tidak valid, atau keyakinan rendah, sistem menampilkan “Tidak dapat dikenali”, tidak menyimpan scan, dan tidak memberi poin. Pengguna diminta memotret ulang atau mengoreksi hasil. Koreksi tidak dipakai untuk melatih model secara otomatis.

**Panduan yang langsung bisa dilakukan.** Setiap kelas sampah punya panduan pembuangan dan konteks lokal, bukan hanya label. Hasil koreksi mengganti panduan lama sepenuhnya.

**Peta yang tidak menyesatkan.** Dari 49 titik nasional, 4 adalah tempat setor warga (bank sampah/TPS 3R di Indramayu) dan 45 adalah fasilitas referensi TPA/TPST. Baris referensi tidak mengklaim jenis sampah yang diterima. Peta default hanya menampilkan tempat setor; pengguna bisa menyalakan filter fasilitas referensi.

**Insentif yang aman.** Poin diberikan server-side, maksimal 50 scan berpoin per 24 jam. Penukaran memakai RPC atomik: kunci baris reward dan profil, cek stok dan saldo, lalu potong poin, kurangi stok, dan buat kode redeem dalam satu transaksi. Tidak ada poin minus, stok minus, atau tukar dobel. Poin tidak bisa dicairkan menjadi uang atau e-wallet.

**Privasi sejak awal.** Tidak ada nama, alamat, atau nomor telepon. Auth anonim memberi ID perangkat untuk poin dan riwayat. Foto hanya disimpan jika pengguna mencentang izin penyimpanan untuk evaluasi; default-nya tidak disimpan.

## 3. Target pengguna dan fitur utama

**Target pengguna:** warga kota yang ingin mulai memilah, komunitas bank sampah, pengelola drop point, dan sekolah/kampanye lingkungan.

**Fitur utama:**
- Scan lewat kamera atau unggah foto, dengan hasil kelas, confidence, dan panduan.
- Koreksi hasil dan riwayat scan.
- Peta 49 titik dengan pencarian terdekat dan filter jenis.
- Leaderboard anonim dengan nickname opsional.
- Poin dan katalog 6 reward: donasi Rp5.000 (50 poin), stiker (100), voucher UMKM Rp10.000 (300), tote bag (500), voucher Rp25.000 (800), sembako (1.000).
- Riwayat penukaran dengan kode unik.
- Admin drop point, katalog reward, dan verifikasi redeem memakai token admin.
- Artikel edukasi dan halaman metodologi/sumber data.

## 4. Arsitektur sistem dan spesifikasi teknologi

**Stack:** Next.js 16 App Router, TypeScript strict, Tailwind CSS 4, Supabase (Postgres, Storage, anonymous auth), Vercel, Gemini 3.5 Flash Lite → Gemini 3.5 Flash → fallback rule-based.

**Alur scan:** browser memperkecil foto ke 512 px/JPEG 0,85 → `POST /api/classify` → validasi Zod dan rate limit → router AI → simpan scan dan poin server-side → respons berisi kelas, sumber, confidence, `scan_id`, `points_awarded`, dan `remaining_scans`.

**Keamanan:** service role hanya di server, RLS aktif, hak tulis client dicabut, error API berformat konsisten, `ADMIN_TOKEN` wajib untuk CRUD admin, dan tidak ada PII di form.

**Data dan evaluasi:** dataset Commons 60 foto, 52 lolos kurasi, akurasi 51/52 (98,1%) pada dataset tersebut. Enam foto HP tim dipakai untuk menguji perilaku penolakan: 2/4 foto non-sampah/campur ditolak pada dua run terakhir, 2/2 objek plastik benar, 0 fallback. Angka field ini indikatif dan tidak boleh diklaim sebagai akurasi lapangan.

**Kualitas:** 155 test otomatis (33 file), lint dan typecheck bersih, build produksi lulus, CI berjalan di setiap push.

## 5. Petunjuk penggunaan dan hasil implementasi

1. Buka https://ecosort-taupe.vercel.app.
2. Di `/scan`, ambil foto atau unggah; opsional centang izin simpan foto untuk evaluasi.
3. Baca hasil, confidence, dan panduan; gunakan Koreksi jika perlu.
4. Buka `/map` untuk melihat tempat setor terdekat.
5. Buka `/profil` untuk mengisi nickname, lalu `/tukar-poin` untuk menukar poin.
6. Tunjukkan kode redeem ke admin; admin memverifikasi di `/admin/redemptions`.

**Hasil implementasi:** alur scan → poin → nickname → redeem → verifikasi admin sudah diuji end-to-end di production. Contoh hasil uji: scan foto menghasilkan 10 poin dan sisa kuota 49/50; redeem menghasilkan kode unik dan status `pending`; admin dapat menandai `fulfilled`; riwayat pengguna menampilkan status terbaru.

**Batasan yang kami akui:** akurasi field belum stabil dengan n=6; rate limit masih in-memory; admin memakai token, bukan role; dua foto field memuat identitas yang sudah disamarkan di versi terbaru, tetapi commit lama masih menyimpan versi asli.

## 6. Potensi pengembangan

- Dataset foto warga yang lebih besar dan berizin, dengan evaluasi per kondisi cahaya dan latar.
- Model on-device (TF.js) untuk mengurangi biaya dan menjaga privasi.
- Integrasi bank sampah untuk pencatatan setoran dan reward lokal.
- Rate limit durable (Upstash/Postgres) dan role admin berbasis sesi.
- Dashboard dampak: jumlah scan, jenis sampah, dan estimasi pengurangan timbulan.
- API untuk dinas lingkungan hidup atau sekolah.

**Daftar pustaka dan sumber:**
- Dokumentasi Next.js 16, Supabase, Vercel, dan Google Gemini API.
- OpenStreetMap/Overpass untuk fasilitas referensi TPA/TPST.
- Wikimedia Commons untuk dataset evaluasi awal.
- Detail teknis: `docs/03` arsitektur, `docs/05` desain AI, `docs/06` database, `docs/16` evaluasi model, `docs/19` katalog reward.
