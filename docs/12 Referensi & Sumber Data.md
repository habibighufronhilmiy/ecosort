# 12 Referensi & Sumber Data

## Sumber data
- Dataset foto sampah: 60 foto (10/kelas) dari Wikimedia Commons, lihat `data/dataset/`. Per-file attribution di `CREDITS.md`, manifest di `data/dataset/manifest.csv`.
- Daftar drop point: kurasi manual (bank sampah/TPS 3R Indramayu) + OpenStreetMap, lihat `data/drop-points/national.csv`.
- Panduan daur ulang: KLHK, Waste4Change, sumber publik.

## Drop point: sumber, cara kurasi, batas

Source of truth sekarang **satu file**: `data/drop-points/national.csv`. Seed SQL
(`supabase/seed/0001_drop_points.sql`) dan daftar preview lokal
(`PREVIEW_SEED_DROP_POINTS` di `src/lib/drop-points.ts`) **digenerate** dari CSV itu
oleh `scripts/build-drop-point-seed.mjs`. Jangan edit dua file hasil generate itu
langsung; ubah CSV lalu jalankan:

```bash
node scripts/build-drop-point-seed.mjs
```

Kolom CSV: `name, lat, lng, types, address, source_url, evidence`.
`types` dipisah `|`. `source_url` hanya diisi untuk baris yang bersumber OSM;
baris berita DLH menyimpan sumber di `evidence`.

### Cara kurasi (2-3 Desember 2026)

1. Tarik semua fasilitas bernama dari OpenStreetMap lewat Overpass API:
   - `landuse=landfill` (TPA),
   - `amenity=waste_transfer_station` (TPS/TPST),
   - `amenity=recycling` (bank sampah / pusat daur ulang).
   Query per pulau/provinsi, `out center tags`, lalu saring yang punya `name`.
2. Reverse-geocode tiap kandidat dengan Nominatim (zoom 18, fallback zoom 15/16)
   untuk mendapat desa/kelurahan, kecamatan, dan kabupaten/kota.
3. Simpan hanya fasilitas yang lolos aturan validasi di bawah.
4. Lima baris Indramayu tetap dari sumber DLH (`https://dlh.indramayukab.go.id`,
   diakses lewat `/wp-json/wp/v2/posts`) seperti sebelumnya, karena tidak semuanya
   punya pin OSM.

### Aturan validasi per titik

- Nama fasilitas jelas dan bisa dicari (bukan "TPS", "Tanah Kosong", "Stockpile A1").
- Alamat minimal **desa/kelurahan + kabupaten/kota** (kebanyakan juga menyebut
  kecamatan). Baris yang cuma "Kecamatan X, Kabupaten Y" ditolak sebagai placeholder.
- Koordinat = titik OSM fasilitas itu (node/way/relation), jadi pin jatuh di lokasi,
  bukan pusat kota.
- `accepted_types` hanya jenis yang wajar untuk fasilitas itu, dan **tidak ada baris
  yang mengklaim B3** karena tidak ada sumber yang memastikan TPA/TPST ini menerima
  B3 dari warga.
- `verified = true` hanya jika ada bukti yang bisa dibuka: URL OSM di `source_url`
  atau berita DLH di `evidence`.
- Tidak ada dua titik dengan koordinat sama (indikasi copy-paste).

### Cakupan

50 titik terverifikasi, tersebar di 16 provinsi: Indramayu (5), Jawa Barat, Banten,
DKI/Jabodetabek, Jawa Tengah, DI Yogyakarta, Jawa Timur, Bali, Aceh, Sumatera Utara,
Jambi, Sumatera Selatan, Kalimantan Selatan, Kalimantan Timur/IKN, Sulawesi Selatan,
Sulawesi Tenggara, Sulawesi Utara, Nusa Tenggara Timur, Maluku Utara, Papua Selatan.

Tabel lengkapnya ada di CSV; file itu sumber yang dipakai generator. Lima baris
Indramayu adalah:

| Fasilitas | Bukti operasional | Sumber | Titik |
|---|---|---|---|
| TPA Pecuk | TPA aktif, disebut dalam laporan kebakaran TPA | Berita DLH "Antisipasi Kebakaran di TPA"; OSM `landuse=landfill` bernama "TPA Pecuk" | Desa Pecuk, Sindang (`-6.339987, 108.300092`) |
| Bank Sampah Induk Berlian | Dibentuk DLH, tahap awal nasabah internal dinas | Berita DLH 22 Jun 2026 | Jl. Mayor Dasuki No. 1, Penganjang, Sindang (`-6.321127, 108.318755`) |
| Bank Sampah Jambangan Jaya | Aktif, terima setoran warga, bayar tunai/tabungan | Berita DLH Feb 2025 (HPSN) dan "Bank Sampah di Indramayu" | Kel. Lemahabang, Indramayu (`-6.330961, 108.323541`) |
| Bank Sampah Bumi Indramayu Lestari | Komunitas aktif, kolaborasi DLH | Berita DLH 2 Sep 2026 | Penimbangan bergilir; dipin di Desa Rawadalem, Balongan (`-6.373557, 108.365472`) |
| TPS 3R Desa Ilir | Beroperasi, produksi pupuk organik cair | Berita DLH Feb 2025 | Desa Ilir, Kandanghaur (`-6.353795, 108.102463`) |

Batas data ini, supaya tidak dibaca melebihi buktinya:

- `verified = true` berarti **fasilitasnya ada, dan pin-nya jatuh di fasilitas OSM
  atau desa/jalan yang benar**. Bukan berarti tim sudah survei ke lokasi, dan bukan
  jaminan jam buka atau gerbang persisnya.
- Untuk baris nasional, pin = titik OSM fasilitas (node/way/relation), akurat sampai
  batas area TPA. Untuk dua baris Indramayu pin adalah pengganti karena unitnya tidak
  punya pin publik (Induk Berlian di jalan kantor DLH; Bumi Indramayu Lestari
  penimbangan bergilir).
- Tidak ada baris yang mengklaim menerima sampah B3 dari warga.
- Fasilitas `amenity=recycling` kecil (bank sampah RW, pengepul) sengaja tidak
  diambil: nama dan bukti operasionalnya terlalu lemah untuk masuk peta.

Kandidat yang sengaja **tidak** dimasukkan: Lamarantarung (Cantigi), Linggajati
dan Arahan Kidul serta Sukasari (Arahan), Langut (Lohbener) — berita DLH 2023
menyebut kelimanya baru "diusulkan dibangun". Juga tidak diambil entri OSM tanpa
nama jelas atau yang bukan fasilitas sampah (mis. `landuse=landfill` yang ternyata
"Lapangan Bola", "Coal Stockpile", "Tanah Kosong").

### Placeholder yang dibersihkan saat seed

Ada dua sumber data dummy yang harus hilang begitu seed dijalankan:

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

## Audit data & peta

- (2 Des 2026) `GET https://ecosort-taupe.vercel.app/api/drop-points` mengembalikan
  5 baris, semuanya `verified = true`, tidak ada placeholder lama.
- (3 Des 2026) Seed nasional: 50 baris dari `data/drop-points/national.csv`. Test
  `tests/data/drop-point-national.test.ts` memastikan CSV, seed SQL, dan preview
  lokal tidak berbeda, semua koordinat di dalam bbox Indonesia, tidak ada koordinat
  ganda, tidak ada klaim B3, dan setiap baris punya bukti.
- Batas yang sama seperti di atas tetap berlaku: pin akurat sampai fasilitas OSM
  atau desa/jalan, bukan pintu masuk, dan data ini belum disurvei langsung.

## Library & aset
- Next.js, React, Tailwind CSS, shadcn/ui, Base UI.
- Supabase JS, Leaflet, Vercel AI SDK.
- lucide-react, Plus Jakarta Sans (SIL OFL).
- Vitest, Zod, tsx.

## AI coding assistant
- Claude Code / opencode (deklarasikan di CREDITS.md).

## Lisensi
- Kode untuk kompetisi IT Competition 2026.
- Data OpenStreetMap: © OpenStreetMap contributors, lisensi ODbL
  (https://www.openstreetmap.org/copyright).
- Pustaka/aset pihak ketiga tetap lisensi masing-masing (CREDITS.md).