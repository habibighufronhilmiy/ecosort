# 19 Katalog & Aturan Reward

Konten final untuk B5 (`docs/18 Feature Sprint.md`). Katalog di bawah **sama
persis** dengan `supabase/seed/0002_rewards.sql`; `tests/data/reward-seed.test.ts`
gagal kalau keduanya berbeda. Angka dipilih supaya bisa ditukar dalam hitungan
hari, bukan bulan.

Skema: `rewards` + `redemptions` (`0004_rewards.sql`, RPC diperbaiki
`0005_fix_redeem_rpc.sql`). Tabel `rewards` tidak punya kolom `id` teks — PK-nya
`uuid`. Kolom "Kode" di bawah hanya label dokumen, bukan nilai yang disimpan.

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

## Katalog final

Nama, harga, stok, `kind`, dan `partner` di bawah identik dengan seed.

| Nama | Kind | Harga (poin) | Stok | Partner | Syarat |
|---|---|---|---|---|---|
| Donasi Rp5.000 | `donation` | 50 | 999 | DLH/komunitas | Tanpa pengambilan fisik; bukti penyaluran dari admin. |
| Paket Stiker EcoSort | `merchandise` | 100 | 100 | Tim EcoSort | Diambil di sekretariat atau saat demo. |
| Voucher UMKM Rp10.000 | `voucher` | 300 | 50 | UMKM mitra | Kode unik, berlaku di mitra yang tertera. |
| Tote Bag EcoSort | `merchandise` | 500 | 25 | Tim EcoSort | Diambil di sekretariat; stok terbatas. |
| Voucher UMKM Rp25.000 | `voucher` | 800 | 20 | UMKM mitra | Kode unik; tidak bisa digabung voucher lain. |
| Paket Sembako | `merchandise` | 1.000 | 10 | Koperasi/UMKM | Verifikasi admin; diambil di lokasi yang ditentukan. |

`kind` mengikuti constraint `0004`: `voucher`, `merchandise`, `donation`.
Seed memakai `name` sebagai kunci idempotensi (`where not exists ... name`), jadi
**jangan ganti nama** tanpa mengubah seed dan test sekaligus.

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

- Harga dan stok di atas sudah masuk seed; validasi ulang hanya kalau Habibi/Rafli
  mengubah data seed.
- Mitra UMKM nyata belum ada. Untuk lomba, `partner` boleh "UMKM mitra (demo)"
  asal tidak diklaim sebagai kerja sama resmi.
- `0004` sudah punya kolom `kind`/`partner`; jangan menambah kolom sendiri di luar
  migrasi.