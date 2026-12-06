# Dataset foto scan (H1)

**Versi: 2026-12-02** (60/60 terkumpul, 52 `checked`, 8 `rejected`; 10 per kelas ×
6 kelas, semua dari Wikimedia Commons, lisensi bebas terverifikasi). Kredit
lengkap di `CREDITS.md`. Delapan foto yang tidak cocok dengan kelasnya
dikeluarkan dari metrik, lihat bagian Progres.

> Angka baku: **60 foto (10/kelas × 6 kelas)**. Angka ini sudah disamakan di
> `docs/01`, `docs/05`, `docs/09`, `docs/11`, `docs/12`, `docs/plan.md`, dan
> `README.md`.

Untuk menambah/mengganti foto, perbaiki filter di `scripts/fetch-dataset.mjs`
lalu jalankan `node scripts/fetch-dataset.mjs` (aman diulang, file yang sudah
ada tidak diunduh ulang).

## Struktur

```
data/dataset/
  manifest.csv          # 1 baris per foto, sumber status
  organic/01.jpg ... 10.jpg
  plastic/01.jpg ... 10.jpg
  paper/01.jpg   ... 10.jpg
  metal/01.jpg   ... 10.jpg
  glass/01.jpg   ... 10.jpg
  hazardous/01.jpg ... 10.jpg
```

Nama file: `<kelas>/<nn>.<ext>` — `nn` = 01..10. Ekstensi `jpg`/`png`/`webp` apa adanya.

## Sumber yang dipakai

Semua foto berasal dari Wikimedia Commons (`source = wikimedia-commons`).
Script hanya menerima lisensi bebas (CC0, CC BY, CC BY-SA, public domain),
membuang judul yang bukan foto sampah (poster, grafik, bangunan, hewan), dan
menolak deret foto hampir kembar agar tidak menumpuk di satu kelas.

**Cara mencocokkan foto ke kelas:** filter memakai kata kunci + kata sampah
pada judul file, bukan kategori Commons. Kategori Commons terlalu berisik
("Plastic bottles" berisi botol madu, "Electronic waste" berisi bangku taman).

## Keterbatasan yang harus disebut di proposal

Foto Commons adalah foto dokumentasi, bukan foto HP warga saat membuang sampah.
Akurasi yang diukur bisa **lebih tinggi** dari performa nyata di lapangan:
background relatif bersih, objek tersorot jelas, dan sebagian berupa tumpukan
bukan satu benda. Tulis keterbatasan ini di bagian metodologi proposal
(alokasi: Radit, H6) supaya tidak dianggap klaim berlebihan.

## Aturan penambahan foto

1. **Satu objek dominan per foto** — tumpukan campur membuat ground truth ambigu.
2. **Jangan** crop, filter, atau edit. Yang dinilai adalah akurasi pada foto apa adanya.
3. Resolusi bebas — pipeline sudah resize ke 512px (`src/lib/image.ts`).
4. **Tidak boleh** satu foto dipakai untuk dua kelas.
5. Aset pihak ketiga wajib masuk `CREDITS.md` (`AGENTS.md` §6).

## Definisi kelas

| Kelas | Termasuk | Batas abu-abu |
|---|---|---|
| `organic` | sisa makanan, daun, kulit buah, kertas tisu bekas makanan | tisu bersih → `paper` |
| `plastic` | botol PET, gelas plastik, kantong, kemasan sachet | sedotan, styrofoam → `plastic` |
| `paper` | kardus, HVS, koran, buku, kemasan kertas bersih | karton minuman laminasi → `paper` |
| `metal` | kaleng minuman, kaleng susu, tutup botol logam, aluminium foil | |
| `glass` | botol kaca, toples, pecahan kaca | |
| `hazardous` | baterai, lampu, obat kadaluarsa, elektronik kecil, aerosol, cat | limbah medis → `hazardous` |

Kalau satu foto masuk dua kelas, **jangan dipakai**. Eval butuh ground truth tunggal.

## Progres

Kolom `status` di `manifest.csv`:

- `todo` belum diunduh
- `collected` sudah diunduh, belum diperiksa
- `checked` sudah diperiksa dan isinya cocok dengan kelas
- `rejected` sudah diperiksa tetapi isinya tidak cocok, tidak dipakai untuk metrik

Hasil kurasi 2 Desember 2026: **52 `checked`, 8 `rejected`**. Foto yang ditolak
tidak diganti, hanya dikeluarkan dari evaluasi, sehingga metrik dihitung pada 52
foto (masih di dalam rentang 50-60).

| File | Alasan ditolak |
|---|---|
| `organic/06.jpg` | Foto dispenser food waste, tidak ada sampah yang terlihat |
| `organic/07.jpg` | Makanan utuh dalam acara, bukan limbah makanan |
| `plastic/06.jpg` | Tempat sampah plastik/kaleng, bukan sampah plastik |
| `paper/07.jpg` | Limbah busa dari pabrik kertas, bukan kertas |
| `paper/10.jpg` | Lemari sampah kertas kosong |
| `glass/01.jpg` | Kontainer bottle bank, bukan kaca |
| `glass/05.jpg` | Kontainer bottle bank, bukan kaca |
| `glass/10.jpg` | Tangga dengan pecahan kaca yang hampir tidak terlihat |

Evaluasi model dijalankan dengan `node scripts/eval-dataset.mjs`. Script hanya
memakai baris `checked`, mengirim gambar ke `/api/classify`, dan menyimpan
confusion matrix ke `data/dataset/eval-<tanggal>.json`.

Hasil 2 Desember 2026: **51/52 benar (98,1%)**, 0 fallback. Laporan lengkap dan
batas evaluasi ada di `docs/16 Evaluasi Model.md`; hasil mentah di
`data/dataset/eval-2026-12-02.json`.

Cek duplikat:
```powershell
Get-ChildItem data/dataset -Recurse -Include *.jpg,*.png | Get-FileHash | Group-Object Hash | Where-Object Count -gt 1
```

## Dataset lapangan (`data/dataset/field/`)

**Versi: 2026-12-06** (6 foto, 6 `checked`). Foto dari HP anggota tim, bukan
Wikimedia Commons. File, label, dan catatan ada di `field-manifest.csv`
(kolom `case`, `expected`, `file`, `status`). Ukuran sampel terlalu kecil untuk
klaim akurasi; dataset ini menguji **perilaku penolakan**, bukan recall.

Struktur dan kolom:

```
data/dataset/field/
  not-waste/01.jpeg ... 03.jpeg   # bukan sampah, expected = unknown
  plastic/01.jpeg ... 02.jpeg     # satu objek dominan
  mixed/01.jpeg                   # tumpukan campur, expected = unknown
```

| Kolom | Isi |
|---|---|
| `case` | `single` (satu objek, dinilai per kelas), `mixed` / `not-waste` (wajib `unknown`) |
| `expected` | kelas asli, atau `unknown` untuk baris yang harus ditolak |
| `status` | `checked` / `rejected` |

Aturan tambahan untuk foto lapangan:

1. Baris `mixed` dan `not-waste` **tidak masuk confusion matrix**. Yang dicatat
   hanya apakah model menolaknya (`unknown`, fallback, atau confidence
   < 0,35) atau membocorkan kelas. Membocorkan kelas berarti foto tidak
   seharusnya mendapat poin; lihat `docs/16`.
2. Jangan menggabungkan angka lapangan dengan angka Commons. Laporkan dua baris
   terpisah.
3. Foto `not-waste/01` dan `not-waste/02` memuat plat nomor dan wajah. Sudah
   disetujui pemilik foto bahwa foto diikutkan apa adanya; jangan dipakai di
   materi promosi.

Jalankan evaluasi lapangan:

```powershell
node scripts/eval-dataset.mjs --manifest data/dataset/field-manifest.csv --out data/dataset/field-eval-2026-12-06.json
```

`--dry-run` memeriksa isi manifest tanpa mengirim request. Script tidak mengirim
bearer token, jadi server tidak menyimpan scan dan tidak memberi poin.