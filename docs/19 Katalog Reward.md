# 19 Katalog & Aturan Reward

Draft konten untuk B5 (`docs/18 Feature Sprint.md`). Ini **bukan** seed final:
tabel `rewards` baru ada setelah migrasi `0004_rewards.sql` (Habibi). Angka di
bawah dipilih supaya bisa ditukar dalam hitungan hari, bukan bulan.

## Patokan ekonomi poin

Dari implementasi saat ini:

- **10 poin per scan** yang berhasil dan tersimpan (`scans.points_awarded`).
- **Maks 50 scan berpoin per 24 jam** → plafon realistis **500 poin/hari**.
- Scan `unknown`, confidence < 0,35, atau fallback **tidak** memberi poin.

Konsekuensi untuk harga:

| Aturan | Alasan |
|---|---|
| Harga termurah **50 poin** (5 scan) | Supaya user baru bisa merasakan redeem di sesi pertama. |
| Harga termahal **1.000 poin** (2 hari maks) | Di atas itu terasa mustahil untuk lomba/demo. |
| Semua harga kelipatan 50 | Menghindari sisa poin yang tidak terpakai. |
| Tidak ada reward bernilai uang tunai/e-wallet | Prinsip sprint: voucher/barang/donasi saja. |

## Katalog awal

| ID | Nama | Kind | Harga (poin) | Stok | Partner | Syarat |
|---|---|---|---|---|---|---|
| `donasi-5k` | Donasi Rp5.000 ke pengelolaan sampah | `donation` | 50 | 999 | DLH/komunitas | Tanpa pengambilan fisik; bukti penyaluran dari admin. |
| `stiker-pack` | Paket 5 stiker EcoSort | `merchandise` | 100 | 100 | Tim EcoSort | Diambil di sekretariat atau saat demo. |
| `voucher-umkm-10k` | Voucher UMKM Rp10.000 | `voucher` | 300 | 50 | UMKM mitra | Kode unik, berlaku di mitra yang tertera. |
| `totebag` | Tote bag kanvas EcoSort | `merchandise` | 500 | 25 | Tim EcoSort | Diambil di sekretariat; stok terbatas. |
| `voucher-umkm-25k` | Voucher UMKM Rp25.000 | `voucher` | 800 | 20 | UMKM mitra | Kode unik; tidak bisa digabung voucher lain. |
| `sembako` | Paket sembako (beras 1 kg + minyak) | `merchandise` | 1.000 | 10 | Koperasi/UMKM | Verifikasi admin; diambil di lokasi yang ditentukan. |

`kind` mengikuti kolom di migrasi `0004`: `voucher`, `merchandise`, `donation`.
Kalau Habibi memakai nilai lain, tabel ini yang disesuaikan, bukan sebaliknya.

## Ketentuan reward (teks untuk UI/FAQ)

1. **Poin bukan uang.** Poin hanya bisa ditukar reward di katalog, tidak bisa
   dicairkan, dipindahtangankan, atau ditukar e-wallet.
2. **Sekali tukar, final.** Setelah konfirmasi, poin terpotong dan **tidak bisa
   refund** atau dibatalkan sendiri oleh user.
3. **Stok terbatas.** Kalau stok habis, reward tidak bisa ditukar sampai admin
   menambah stok.
4. **Kode redeem unik.** Setiap penukaran menghasilkan satu kode; admin
   memverifikasi kode saat serah terima dan menandai `fulfilled`.
5. **Poin tidak bisa minus.** Server menolak penukaran kalau saldo kurang, stok
   habis, atau reward nonaktif — semuanya dalam satu transaksi.
6. **Tanpa data pribadi.** Aplikasi tetap anonim; pengambilan reward fisik
   dikoordinasikan lewat admin, bukan lewat formulir data pribadi.
7. **Penyalahgunaan.** Poin dari scan yang tidak valid (fallback, `unknown`,
   confidence rendah) tidak pernah masuk, jadi tidak ada poin untuk ditukar.

## Alur redeem (ringkas)

1. User buka `/tukar-poin`, lihat saldo + katalog.
2. Klik reward → modal "Tukar X poin?".
3. Sukses → tampil kode + status `pending`.
4. Admin menandai `fulfilled` setelah serah terima, atau `cancelled` kalau gagal
   (poin dikembalikan oleh admin, bukan otomatis).
5. Riwayat di `/tukar-poin/riwayat`.

## Yang perlu diputuskan tim

- Harga dan stok di atas masih usulan; validasi dengan Habibi/Rafli sebelum seed.
- Mitra UMKM nyata belum ada. Untuk lomba, `partner` boleh "UMKM mitra (demo)"
  asal tidak diklaim sebagai kerja sama resmi.
- Kalau `0004` tidak punya kolom `kind`/`partner`, konten ini dipangkas mengikuti
  schema final — jangan menambah kolom sendiri.