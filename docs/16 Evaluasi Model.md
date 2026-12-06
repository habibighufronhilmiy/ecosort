# 16 Evaluasi Model

## Ringkasan

- Tanggal: 2 Desember 2026
- Endpoint: `https://ecosort-taupe.vercel.app/api/classify`
- Model: Gemini lewat router (`gemini-3.5-flash-lite` lalu `gemini-3.5-flash`).
  Respons hanya mencatat `source = gemini`, jadi laporan ini tidak mengklaim
  model mana yang menjawab tiap foto.
- Dataset evaluasi: **52 foto** Commons yang lolos kurasi (8 foto ditolak)
- Hasil: **51/52 benar, akurasi 98,1%**
- Fallback: **0** (semua prediksi berasal dari Gemini)

Angka ini berlaku untuk dataset Commons yang relatif bersih, **bukan** klaim
akurasi di foto HP warga. Batas ini sudah ditulis di `data/dataset/README.md`
dan wajib disebut di proposal.

## Dataset

Total 60 foto (10 per kelas). Kurasi manual 2 Desember 2026 memeriksa satu per
satu isi foto:

- **52 `checked`**: isi foto cocok dengan kelas.
- **8 `rejected`**: tidak dipakai untuk metrik. Alasannya ada di
  `data/dataset/README.md`, ringkasnya: foto tempat sampah/kontainer, makanan
  utuh, limbah busa pabrik kertas, dan satu foto tangga dengan pecahan kaca yang
  hampir tidak terlihat.

Komposisi yang dievaluasi tidak lagi rata 10 per kelas:

| Kelas | Foto dievaluasi |
|---|---|
| organic | 8 |
| plastic | 9 |
| paper | 8 |
| metal | 10 |
| glass | 7 |
| hazardous | 10 |
| **Total** | **52** |

## Metode

1. `node scripts/eval-dataset.mjs` membaca `data/dataset/manifest.csv` dan hanya
   memakai baris `status = checked`.
2. Setiap gambar dikirim sebagai base64 ke `POST /api/classify`.
3. Jeda 3,3 detik antar-request agar tidak melewati rate limit 20/menit.
4. Kalau respons pertama `source = fallback`, request diulang maksimal 3 kali.
   Fallback tidak dihitung sebagai prediksi model.
5. Hasil mentah disimpan di `data/dataset/eval-2026-12-02.json`.

## Hasil

| Kelas | Benar | Total | Recall |
|---|---|---|---|
| organic | 8 | 8 | 100% |
| plastic | 9 | 9 | 100% |
| paper | 8 | 8 | 100% |
| metal | 10 | 10 | 100% |
| glass | 7 | 7 | 100% |
| hazardous | 9 | 10 | 90% |
| **Semua** | **51** | **52** | **98,1%** |

Confusion matrix (baris = kelas asli, kolom = prediksi):

| Asli \ Prediksi | organic | plastic | paper | metal | glass | hazardous |
|---|---|---|---|---|---|---|
| organic | 8 | 0 | 0 | 0 | 0 | 0 |
| plastic | 0 | 9 | 0 | 0 | 0 | 0 |
| paper | 0 | 0 | 8 | 0 | 0 | 0 |
| metal | 0 | 0 | 0 | 10 | 0 | 0 |
| glass | 0 | 0 | 0 | 0 | 7 | 0 |
| hazardous | 0 | 0 | 0 | 0 | 1 | 9 |

## Analisis kesalahan

Satu-satunya kesalahan: `hazardous/09.jpg` (lampu pijar rusak) diprediksi
**glass** dengan confidence 0,95. Model melihat bentuk kaca lampu, bukan konteks
bahwa lampu bekas termasuk B3. Ini contoh nyata batas model pada objek yang
bentuknya milik satu kelas tetapi konteksnya milik kelas lain.

`hazardous/10.jpg` (lampu rusak yang sama dari sudut lain) tetap benar. Jadi
kesalahan ini tidak konsisten antar-foto, bukan pola kelas yang gagal total.

## Batas evaluasi

- Foto Commons adalah foto dokumentasi, bukan foto HP warga. Background relatif
  bersih, objek jelas, dan sebagian berupa tumpukan. Akurasi lapangan bisa lebih
  rendah.
- Script evaluasi mengirim file asli apa adanya, sedangkan pengguna nyata melewati
  `resizeImageToDataUrl` (`src/features/scan/client-image.ts`) yang memperkecil
  gambar ke 512px, JPEG 0,85 sebelum dikirim ke `/api/classify`. Jadi angka di
  atas diukur pada input yang lebih tajam dari input produksi; performa di
  aplikasi bisa lebih rendah.
- Setelah kurasi, jumlah per kelas 7-10 foto. Satu kesalahan menggeser recall
  satu kelas sebesar 10-14%.
- Evaluasi hanya satu kali jalan, bukan rata-rata beberapa run.
- Angka 98,1% hanya boleh diklaim untuk 52 foto ini, bukan untuk populasi foto
  sampah secara umum.
- Tidak ada klaim akurasi per-kelas di luar tabel di atas.

## Uji lapangan (n=6, indikatif)

6 foto dari HP anggota tim (`data/dataset/field/`) menguji perilaku penolakan,
bukan akurasi. Isinya 3 bukan sampah, 2 objek tunggal (plastik), dan 1 tumpukan
campur. Baris yang wajib dijawab `unknown` (4 foto) tidak masuk confusion matrix.

Hasil uji lapangan dijalankan **6 Desember 2026** terhadap production, 0 fallback.
Dua run terakhir (setelah wajah/plat disamarkan) konsisten:

| Metrik | Hasil |
| --- | --- |
| Penolakan foto non-sampah + campur | **2/4** (50%) |
| Bocor menjadi kelas sampah | **2/4**: `not-waste/03` -> `glass` (0,85) dan `mixed/01` -> `hazardous` |
| Objek tunggal plastik | **2/2** benar (`plastic`, 0,95) |
| Fallback | 0/6 |

Output: `data/dataset/field-eval-2026-12-06.json` (perintah di bagian Reproduksi).
Run pertama sebelum redaksi memberi 3/4; `mixed/01` berubah dari `unknown` menjadi
`hazardous` di dua run berikutnya. Dengan `n=6`, perbedaan ini menunjukkan hasil
belum stabil, bukan peningkatan/penurunan yang bisa diklaim.

Evaluasi ini berjalan tanpa auth, jadi kolom `saved`/`pointsAwarded` di JSON selalu
false/0. Uji terpisah dengan auth anonim pada `not-waste/03` menunjukkan hasil
`glass` 0,85 tetap **disimpan dan diberi 10 poin**; kebocoran non-sampah bisa
memberi poin kalau user punya sesi.

Yang dilaporkan hanya dua angka: berapa dari 4 foto non-sampah/campur yang
ditolak model, dan berapa yang bocor menjadi kelas sampah. Baris `single` (2
foto) dicatat apa adanya sebagai anekdot, tanpa persentase. `n=6` tidak cukup
untuk klaim recall per kelas, dan tidak boleh digabung dengan angka 52 foto
Commons di atas.

Batas tambahan yang harus disebut saat presentasi:

- Dua foto memuat identitas (wajah, plat nomor). Versi di repo sekarang sudah
  disamarkan (wajah dan plat di-blur). History sudah di-rewrite 6 Desember 2026
  untuk menghapus blob asli dari semua commit dan branch; ref PR #23 di GitHub
  masih bisa menyimpan commit lama sampai dihapus oleh GitHub/support.
- `not-waste/03` (botol parfum) adalah ground truth lemah: secara visual ia
  memang botol kaca. Jawaban `glass` tidak dipakai sebagai klaim akurasi kelas.
- `mixed/01` (kabel, kertas, sachet, kantong) dijawab `hazardous`; ini dihitung
  sebagai kebocoran karena tidak ada indikasi bahan berbahaya di manifest.
- Semua file beresolusi 9:16 (720x1280 / 900x1600) tanpa EXIF, ciri hasil ekspor
  galeri, bukan file mentah kamera.

## Reproduksi

```bash
node scripts/eval-dataset.mjs
```

Opsi: `--base-url`, `--delay`, `--limit`, `--out`. Output JSON berisi hasil per
foto, confusion matrix, dan daftar foto yang ditolak.
