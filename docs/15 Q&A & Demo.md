# 15 Q&A & Demo

## Demo (10 menit)
1. **Landing** (1 menit): jelaskan masalah sampah tidak terpilah, target pengguna, dan alur.
2. **Scan** (3 menit): upload foto botol plastik -> hasil `Plastik`, confidence, panduan, +10 poin.
3. **Koreksi** (1 menit): klik Koreksi -> pilih kelas lain -> simpan.
4. **Riwayat** (1 menit): tunjukkan scan tersimpan.
5. **Peta** (1 menit): 4 tempat setor + 45 fasilitas referensi, filter jenis, nearest.
6. **Leaderboard** (1 menit): poin user.
7. **Admin** (1 menit): buka `/admin/drop-points`, masukkan token, tunjukkan CRUD.
8. **Artikel/Tentang** (1 menit): edukasi + metodologi + sumber.
9. **Penutup** (1 menit): dampak, batasan, potensi.

## Q&A teknis

**Q: Kenapa pakai Gemini, bukan model lokal?**
A: Akurasi vision lebih baik tanpa training dataset besar. Model lokal (TF.js) butuh dataset dan waktu; Gemini cocok untuk 7 hari. Fallback rule-based tetap ada jika API gagal.

**Q: Kenapa model Gemini 3.5 Flash Lite, bukan yang lain?**
A: Model 2.0/2.5 sudah tidak tersedia untuk akun baru; 3.8 kena kuota free tier. 3.5 Flash Lite stabil, cepat, dan mendukung image. Fallback ke 3.5 Flash.

**Q: Bagaimana kalau API down/limit?**
A: Router mencoba 3.5 Flash Lite -> 3.5 Flash -> fallback rule-based. UI tetap menampilkan hasil/arah scan ulang.

**Q: Apakah AI selalu benar?**
A: Tidak. Confidence ditampilkan; user bisa koreksi. Koreksi disimpan untuk evaluasi (active learning).

**Q: Kenapa tidak pakai login?**
A: Mengurangi friksi dan PII. Supabase anonymous auth memberi user ID aman untuk poin/riwayat tanpa form.

**Q: Bagaimana keamanan data?**
A: Supabase RLS, service role hanya server (`import 'server-only'`), rate limit per IP, validasi Zod, `ADMIN_TOKEN` untuk CRUD.

**Q: Kenapa admin pakai token, bukan role?**
A: Untuk demo cepat. Produksi idealnya role/session server-side; token adalah kompromi scope 7 hari.

**Q: Kenapa tempat setor yang bisa dipakai warga hanya sedikit?**
A: Karena kejujuran data. Dataset nasional berisi 49 pin: 4 tempat setor (bank sampah/TPS 3R di Indramayu) dan 45 TPA/TPST yang dipisahkan sebagai fasilitas referensi, bukan tujuan setor, karena warga tidak bisa menyerahkan sampah ke gerbang TPA. Setiap TPA/TPST sengaja tidak mengklaim jenis sampah apa pun. Sumber dan batas akurasi di `docs/12`.

**Q: Kenapa TPA dimasukkan kalau bukan tempat setor?**
A: Supaya peta tidak menyembunyikan fakta bahwa fasilitas pengolahan itu ada, sekaligus tidak menyesatkan. Pin TPA diberi label "Fasilitas referensi" dan tidak menampilkan kategori sampah. Peta default hanya menampilkan tempat setor.

**Q: Bagaimana skala jika user banyak?**
A: Vercel serverless + Supabase. Bottleneck: rate limit API AI dan kuota free tier. Solusi: cache hash gambar, queue, provider fallback, upgrade plan.

**Q: Bagaimana akurasi diukur?**
A: Dataset 60 foto (10/kelas) dari Wikimedia Commons; 52 lolos kurasi, 8 ditolak. Evaluasi pada 52 foto menghasilkan 51 benar (98,1%), 0 fallback. Batas: foto Commons bukan foto HP warga, jadi akurasi lapangan bisa berbeda. Detail di `docs/16`.

**Q: Apa bedanya dengan aplikasi bank sampah biasa?**
A: Fokus pada klasifikasi otomatis + panduan pembuangan + peta drop point + gamifikasi poin, bukan hanya pencatatan tabungan sampah.

**Q: Apa potensi pengembangan?**
A: Model on-device (TF.js), dataset foto warga, integrasi bank sampah, reward UMKM, API untuk dinas, laporan dampak karbon.

**Q: Apa tantangan terbesar?**
A: Kualitas data drop point dan akurasi model pada foto dunia nyata. Kami memilih validasi data dan transparansi batas.

## Angka yang boleh diklaim
- 99 tests lulus.
- 4 tempat setor terverifikasi + 45 fasilitas referensi (TPA/TPST) di 16 provinsi.
- 3 artikel edukasi.
- 52 foto dataset `checked`, 8 `rejected`.
- Akurasi 51/52 (98,1%) pada dataset Commons, bukan foto lapangan.
- Build & typecheck bersih.
- Jangan klaim akurasi lapangan atau akurasi per-kelas di luar `docs/16`.
