# Dataset foto scan (H1)

**Status: 60/60 terkumpul** (10 per kelas × 6 kelas), semua dari Wikimedia
Commons, lisensi bebas terverifikasi. Kredit lengkap di `CREDITS.md`.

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

Kolom `status` di `manifest.csv`: `todo` → `collected` → `checked`.

Semua 60 baris saat ini `collected` (belum dikurasi manual per foto).
Naikkan ke `checked` setelah ada yang memeriksa satu per satu bahwa isi foto
cocok dengan kelasnya — langkah ini belum dilakukan.

Cek duplikat:
```powershell
Get-ChildItem data/dataset -Recurse -Include *.jpg,*.png | Get-FileHash | Group-Object Hash | Where-Object Count -gt 1
```