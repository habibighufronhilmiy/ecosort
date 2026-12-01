# Dataset foto scan (H1)

Target: **50 foto uji**, 10 per kelas, untuk eval akurasi di H5/H6
(`docs/05 Desain AI.md` → Eval, `docs/02 PRD.md` → akurasi ≥80%).

Kelas: `organic`, `plastic`, `paper`, `metal`, `glass`, `hazardous`.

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

## Aturan pengambilan foto

1. **Foto sendiri diutamakan** (kamera HP). Ini yang paling aman untuk kompetisi: tidak ada isu lisensi, dan sesuai kondisi nyata.
2. **Satu objek dominan per foto.** Hindari tumpukan campur — model akan menebak kelas mayoritas dan eval jadi bias.
3. **Variasi wajib**, per kelas minimal:
   - 3 foto cahaya terang luar ruangan
   - 3 foto dalam ruangan
   - 2 foto sudut/jarak berbeda
   - 2 foto objek "sulit" (kusut, kotor, sebagian tertutup)
4. **Jangan** crop, filter, atau edit. Yang dinilai adalah akurasi model pada foto apa adanya.
5. Resolusi bebas — pipeline sudah resize ke 512px (`src/lib/image.ts`).
6. **Tidak boleh** foto yang sama dipakai untuk dua kelas.

## Sumber yang diizinkan

| Sumber | Boleh | Catatan |
|---|---|---|
| Foto tim sendiri | Ya (utama) | Tulis `self` di kolom `source` |
| Wikimedia Commons | Ya | Cek lisensi per file, catat di `license` |
| Pexels / Unsplash | Ya | Catat URL + lisensi |
| Google Images / hasil search | **Tidak** | Lisensi tidak jelas |
| Screenshot dari dataset lain | **Tidak** | Kecuali lisensinya eksplisit (mis. TrashNet CC-BY) |

**Setiap aset pihak ketiga wajib masuk `CREDITS.md`** (`AGENTS.md` §6) — kalau ragu, foto sendiri saja.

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

Isi kolom `status` di `manifest.csv`: `todo` → `collected` → `checked`.

Selesai kalau: 50 baris `checked`, 10 per kelas, tidak ada file duplikat
(cek cepat: `Get-FileHash data/dataset/*/* | Group-Object Hash`).