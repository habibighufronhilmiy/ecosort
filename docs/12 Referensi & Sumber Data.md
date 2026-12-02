# 12 Referensi & Sumber Data

## Sumber data
- Dataset foto sampah: 60 foto (10/kelas) dari Wikimedia Commons, lihat `data/dataset/`. Per-file attribution di `CREDITS.md`, manifest di `data/dataset/manifest.csv`.
- Daftar drop point: kurasi manual (bank sampah/TPS 3R Indramayu) + OpenStreetMap.
- Panduan daur ulang: KLHK, Waste4Change, sumber publik.

### Drop point (seed terverifikasi)

Sumber utama berita resmi DLH Kabupaten Indramayu, `https://dlh.indramayukab.go.id`
(diakses lewat `/wp-json/wp/v2/posts`: 164 berita, disaring kata kunci bank sampah /
TPS 3R / TPA / TPST). Koordinat diambil dari OpenStreetMap lewat Photon geocoder,
lalu dicocokkan namanya satu per satu.

| Fasilitas | Bukti operasional | Sumber | Titik |
|---|---|---|---|
| TPA Pecuk | TPA aktif, disebut dalam laporan kebakaran TPA | Berita DLH "Antisipasi Kebakaran di TPA"; OSM `landuse=landfill` bernama "TPA Pecuk" | Desa Pecuk, Sindang (`-6.339987, 108.300092`) |
| Bank Sampah Induk Berlian | Dibentuk DLH, tahap awal nasabah internal dinas | Berita DLH 22 Jun 2026 | Jl. Mayor Dasuki No. 1, Penganjang, Sindang (`-6.321127, 108.318755`) |
| Bank Sampah Jambangan Jaya | Aktif, terima setoran warga, bayar tunai/tabungan | Berita DLH Feb 2025 (HPSN) dan "Bank Sampah di Indramayu" | Kel. Lemahabang, Indramayu (`-6.330961, 108.323541`) |
| Bank Sampah Bumi Indramayu Lestari | Komunitas aktif, kolaborasi DLH | Berita DLH 2 Sep 2026 | Penimbangan bergilir; dipin di Desa Rawadalem, Balongan (`-6.373557, 108.365472`) |
| TPS 3R Desa Ilir | Beroperasi, produksi pupuk organik cair | Berita DLH Feb 2025 | Desa Ilir, Kandanghaur (`-6.353795, 108.102463`) |

Batas data ini, supaya tidak dibaca melebihi buktinya:

- `verified = true` berarti **fasilitasnya ada, beroperasi, dan pin-nya jatuh di
  desa/jalan yang benar**. Bukan berarti tim sudah survei ke lokasi, dan bukan
  jaminan jam buka atau gerbang persisnya.
- Akurasi pin sekitar tingkat desa/jalan, bukan pintu masuk. Untuk Bank Sampah
  Induk Berlian, pin memakai jalan kantor DLH karena lokasi unitnya tidak
  dipublikasikan. Untuk Bank Sampah Bumi Indramayu Lestari, alamatnya memang
  bergilir sehingga tidak ada satu titik tetap.
- Tidak ada baris yang mengklaim menerima sampah B3. Tidak ada sumber yang
  memastikan fasilitas Indramayu menerima B3 dari warga.

Kandidat yang sengaja **tidak** dimasukkan: Lamarantarung (Cantigi), Linggajati
dan Arahan Kidul serta Sukasari (Arahan), Langut (Lohbener). Berita DLH 2023
menyebut kelimanya baru **"diusulkan dibangun"** TPS 3R, jadi belum ada fasilitas
di sana. Menaruhnya di peta akan mengarahkan warga ke pusat desa tanpa tujuan.

### Placeholder yang dibersihkan saat seed

Ada dua sumber data dummy yang harus hilang begitu seed terverifikasi dijalankan:

- `supabase/migrations/0001_init.sql` menyisipkan 2 baris dengan `verified = true`
  dan alamat literal `'Jl. ...'`: **TPS 3R Indramayu** dan **Bank Sampah Sejahtera**.
  Keduanya tidak ada di Indramayu; nama "Sejahtera" pun tidak muncul di sumber mana pun.
- Seed H1 lama (PR #1) menyisipkan 10 baris `verified = false` di pusat kecamatan.

Seed sekarang membuka dengan:

```sql
delete from public.drop_points
where verified = false
   or name in ('TPS 3R Indramayu', 'Bank Sampah Sejahtera');
```

Kenapa harus dua cabang: 10 baris H1 tertangkap `verified = false`, tapi 2 baris
dari migration justru `verified = true` sehingga hanya bisa ditangkap lewat nama.
Baris yang dibuat admin lewat `/admin/drop-points` aman karena `verified = true`
dengan nama asli.

## Audit data & peta (2 Desember 2026)

- `GET https://ecosort-taupe.vercel.app/api/drop-points` mengembalikan **5 baris**,
  semuanya `verified = true`, dan tidak ada placeholder lama.
- Nama, koordinat, `accepted_types`, dan alamat kelima baris sama dengan seed dan
  preview lokal. Tidak ada baris yang mengklaim B3.
- `GET /map` mengembalikan 200. Uji unit filter/urut peta mencakup pencarian nama,
  pencarian alamat, filter jenis sampah, filter `verified`, dan urutan jarak.
- Batas yang sama seperti di atas tetap berlaku: pin akurat sampai desa/jalan,
  bukan pintu masuk, dan data ini belum disurvei langsung ke lokasi.

## Library & aset
- Next.js, React, Tailwind CSS, shadcn/ui, Base UI.
- Supabase JS, Leaflet, Vercel AI SDK.
- lucide-react, Plus Jakarta Sans (SIL OFL).
- Vitest, Zod, tsx.

## AI coding assistant
- Claude Code / opencode (deklarasikan di CREDITS.md).

## Lisensi
- Kode untuk kompetisi IT Competition 2026.
- Pustaka/aset pihak ketiga tetap lisensi masing-masing (CREDITS.md, THIRD_PARTY_NOTICES.md).