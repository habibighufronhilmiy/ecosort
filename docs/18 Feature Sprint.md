# 18 Feature Sprint

Sprint fitur setelah audit P1. Tujuan: menambah 5 fitur prioritas + sistem tukar poin
yang aman, tanpa mengulang celah keamanan poin.

## Prinsip
- Poin hanya berubah lewat server (service role).
- Redeem poin harus atomik: tidak boleh minus, tidak boleh stok minus, tidak boleh double.
- Tidak ada cash/e-wallet. Reward berupa voucher/merchandise/sembako/donasi.
- Semua fitur baru punya test dan dokumentasi.

## Sprint A — fitur cepat (P1)
### A1. Prompt “bukan sampah” [Habibi]
- [x] Update prompt di `src/lib/ai/router.ts`: jika gambar bukan sampah, return `unknown`.
- [x] Pastikan `unknown` tidak disimpan dan tidak memberi poin.
- Acceptance: foto wajah/meja → `unknown`, `saved=false`, `points_awarded=0`.

### A2. Nickname profil [Habibi + Rafli]
Backend:
- [x] `PATCH /api/profile` (server, service role) menerima `{ nickname }`.
- [x] Validasi 3–24 karakter, huruf/angka/spasi, filter kata kasar (`src/lib/nickname.ts`).
- [x] Simpan ke `profiles.nickname`.
Frontend:
- [ ] Form nickname di `/scan` atau `/profil`.
- [ ] Tampilkan nickname di leaderboard.
- Acceptance: leaderboard tidak lagi semua “Anonim”; nickname tersimpan.

### A3. Notice privasi + consent foto [Rafli + Habibi + Radit]
- [ ] Notice di `/scan`: foto dikirim ke Gemini untuk klasifikasi.
- [ ] Checkbox opsional “izinkan foto disimpan untuk evaluasi” (frontend Rafli).
- [x] Backend hanya menyimpan foto jika consent true (`saveImage` → Supabase Storage).
- [ ] Update wording di `/tentang` dan proposal. *(`/tentang` selesai 3 Des: foto dikirim ke Gemini, file tidak disimpan tanpa izin, koreksi bukan training. Proposal PDF di luar repo, perlu sinkron manual.)*
- Acceptance: user tahu foto dikirim ke AI; penyimpanan foto opt-in.

### A4. Sisa kuota poin harian [Habibi + Rafli]
Backend:
- [x] `/api/classify` mengembalikan `remaining_scans` (0–50).
- Frontend:
- [ ] Tampilkan “Sisa scan berpoin hari ini: X/50” di `/scan` (frontend Rafli).
- Acceptance: angka turun setelah scan berhasil; 0 saat limit.

## Sprint B — tukar poin (P1 baru)
### B1. Database & RPC [Habibi]
Migration `0004_rewards.sql`:
- [x] `rewards(id, name, description, cost_points, stock, kind, active, partner, created_at)`
- [x] `redemptions(id, user_id, reward_id, cost_points, status, code, created_at)`
- [x] status: `pending|fulfilled|cancelled`
- [x] RLS: rewards public read; redemptions user read own; write hanya service role.
- [x] RPC `redeem_reward(p_reward_id uuid)` security definer:
  - cek auth.uid()
  - cek reward aktif + stok > 0
  - cek points >= cost
  - potong points, kurangi stock, insert redemption + kode unik
  - semua dalam satu transaksi
- Acceptance: poin tidak bisa minus, stok tidak minus, double redeem gagal.

### B2. API rewards [Habibi]
- [x] `GET /api/rewards` → katalog aktif + stok.
- [x] `POST /api/rewards/:id/redeem` → panggil RPC.
- [x] `GET /api/redemptions` → riwayat milik user.
- [x] `GET /api/admin/redemptions` + `PATCH` status (admin token).
- [x] Test: redeem sukses, poin kurang, stok habis, akses admin.

### B3. UI tukar poin [Rafli]
- [ ] `/tukar-poin`: saldo poin + katalog reward.
- [ ] Modal konfirmasi: “Tukar X poin?”.
- [ ] Setelah sukses: tampil kode redeem + status.
- [ ] `/tukar-poin/riwayat`: daftar redemption.
- [ ] Link “Tukar Poin” di nav/profile.
- Acceptance: alur redeem selesai tanpa refresh manual.

### B4. Admin reward [Rafli + Habibi]
- [ ] `/admin/rewards`: CRUD reward + stok.
- [ ] `/admin/redemptions`: lihat kode, tandai fulfilled/cancelled.
- Acceptance: admin bisa menandai redeem selesai.

### B5. Konten & aturan reward [Radit]
- [x] Katalog awal: stiker, voucher UMKM, totebag, sembako, donasi.
- [x] Harga poin + stok + syarat.
- [x] Ketentuan: tidak bisa refund, stok terbatas, verifikasi admin.
- [ ] Update proposal/docs/video. *(docs selesai; proposal PDF di luar repo dan
  video menunggu rekaman, sinkron manual.)*

> Final 4 Des 2026: `docs/19 Katalog Reward.md` (katalog, harga, stok, syarat,
> ketentuan, alur redeem) sudah sinkron dengan `supabase/seed/0002_rewards.sql`,
> dijaga `tests/data/reward-seed.test.ts`. Seed dijalankan setelah
> `0004_rewards.sql` + `0005_fix_redeem_rpc.sql`. UI `/tukar-poin` masih B3
> (Rafli), jadi QA alur redeem belum bisa ditutup.

## Urutan kerja
1. A1 + A2 backend + A4 backend (Habibi).
2. A2 frontend + A3 notice + A4 UI (Rafli).
3. B1 + B2 (Habibi).
4. B3 + B4 (Rafli).
5. B5 + QA + docs (Radit).
6. E2E test + deploy.

## Branch
- `feat/profile-nickname`
- `feat/privacy-consent`
- `feat/points-quota`
- `feat/rewards`
- `feat/rewards-ui`

## Definition of done
- Lint 0 error, typecheck, test, build lulus.
- CI hijau.
- Redeem tidak bisa membuat poin/stok minus.
- Nickname tampil di leaderboard.
- Notice privasi terlihat di `/scan`.
- Admin bisa memenuhi redemption.
- Docs/proposal diperbarui.