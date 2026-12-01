# 01 Design Doc

## Latar belakang
Sampah yang tidak terpilah dengan benar memperburuk pencemaran lingkungan dan menurunkan efektivitas daur ulang. Banyak warga tidak tahu cara membuang jenis sampah tertentu.

## Masalah
- Warga kesulitan mengidentifikasi jenis sampah.
- Informasi drop point/TPS 3R tidak mudah diakses.
- Motivasi pilah sampah rendah (tidak ada feedback/gamifikasi).

## Tujuan
- Klasifikasi sampah otomatis dari foto (AI).
- Panduan pembuangan + dampak lingkungan.
- Peta drop point terdekat.
- Gamifikasi poin/leaderboard untuk meningkatkan partisipasi.

## Non-goals
- Tidak membangun model ML custom dari nol (pakai AI router + fallback).
- Tidak ada login/PII.
- Tidak ada IoT/sensor hardware.
- Tidak ada fitur chat real-time antar pengguna.

## Pengguna target
- Warga umum (mobile-first).
- Admin bank sampah/TPS (CRUD drop point).

## Constraints
- 7 hari, 3 orang.
- Semua gratis (free tier).
- Online demo via Zoom; jaringan bisa lemah.
- Tanpa login; identitas berbasis anonymous device id.

## Kriteria sukses
- Scan foto → hasil kelas + confidence + panduan dalam <5 detik.
- Demo live tanpa error pada fitur utama.
- Akurasi ≥80% pada 60 foto uji (10 per kelas × 6 kelas).
- UI responsive (mobile & desktop).