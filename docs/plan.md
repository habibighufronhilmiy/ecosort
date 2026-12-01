# EcoSort AI — Rencana Kerja (SiagaKU-style)

## 1. Tujuan
Web app klasifikasi sampah full otomatis dengan AI router (Gemini -> Groq -> fallback), tanpa login (anonymous auth), untuk IT Competition 2026 (Web Development), tema "Empowering Innovation Through Technology", subtema Lingkungan & Keberlanjutan. Struktur & konvensi mengikuti repo SiagaKU (Zilfs/SiagaKU).

## 2. Nama Proyek (usulan)
- EcoSort (atau EcoSortKU / SampahKU). Domain: ecosort.vercel.app (opsional).

## 3. Scope 7 Hari
Wajib:
- Tanpa login (Supabase anonymous auth) + profil (nickname) + poin.
- Scan kamera/upload -> klasifikasi AI otomatis (router) -> hasil + panduan + poin.
- Fallback otomatis (Groq -> rule-based) jika Gemini gagal.
- Koreksi opsional (user ubah kelas) -> simpan feedback (active learning).
- Riwayat scan.
- Peta drop point (Leaflet + OSM) + CRUD admin sederhana.
- Leaderboard sederhana.

Opsional (jika waktu sisa):
- Challenge mingguan.
- Gemini/Groq insight chatbot edukasi.
- Artikel edukasi (static).
- Web Push / cron (seperti SiagaKU) — opsional, risiko scope.

Dipotong:
- Auth email/password (ganti anonymous).
- ML training custom.

## 4. Tech Stack (gratis, mengikuti SiagaKU)
- Framework: Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS 4, shadcn/ui + Base UI.
- Data: Supabase Postgres, Zod, server-only service role, anonymous auth.
- AI: Vercel AI SDK (@ai-sdk/google, @ai-sdk/groq, @ai-sdk/openai-compatible opsional), AI router Gemini -> Groq -> fallback.
- Peta & visual: Leaflet, OpenStreetMap, lucide-react, font Plus Jakarta Sans (opsional).
- Pengujian: Vitest, ESLint, Prettier, tsx.
- Deploy: Vercel free; (opsional) GitHub Actions cron.

## 5. Arsitektur (SiagaKU-style)
```
flowchart LR
  U[Browser] --> N[Next.js di Vercel]
  N --> S[Server Components + Route Handlers (Zod + rate limit)]
  S --> DB[(Supabase Postgres)]
  S --> AI[AI Router]
  AI --> G[Gemini Vision]
  AI --> Q[Groq Vision/Text]
  AI --> F[Rule-based fallback]
  S --> P[Leaflet/OSM]
```
- Route handler validasi input dengan Zod + rate limit.
- Semua akses Supabase memakai service role di server.
- Kunci SUPABASE_SERVICE_ROLE_KEY hanya server.

## 6. Struktur Folder (mengikuti SiagaKU)
```
src/
  app/            # route tipis: halaman (site) dan /api
  components/     # ui/, layout/, map/, result-card
  lib/            # db, ai router, geo, image, rate-limit, zod schemas
  features/       # scan, history, map, leaderboard, admin
data/             # (opsional) dataset foto, seed drop points
scripts/          # seed, smoke, eval, health checks
supabase/         # migrations SQL
docs/             # dokumentasi teknis & deliverable lomba
tests/            # vitest
```
Root: .env.example, .gitignore, .prettierrc, eslint.config.mjs, next.config.ts, package.json, tsconfig.json, vercel.json, vitest.config.mts, AGENTS.md, CLAUDE.md, CREDITS.md, THIRD_PARTY_NOTICES.md, README.md.

## 7. Skema Database (Supabase)
- profiles(id uuid PK, anon_id text unique, nickname text, points int default 0, created_at)
- scans(id uuid PK, anon_id text, image_url text, predicted_class text, confidence numeric, final_class text, corrected bool, source text, created_at)
- scan_feedback(id uuid PK, scan_id uuid FK, corrected_class text, note text, created_at)
- drop_points(id uuid PK, name text, lat numeric, lng numeric, accepted_types text[], address text, verified bool, created_by text, created_at)
- leaderboard view: agregasi points per anon_id/nickname.

RLS: anonymous user hanya data sendiri (berdasarkan anon_id); admin role untuk drop_points CRUD.

## 8. AI Router
- Urutan (image): Gemini Vision -> Groq -> rule-based fallback.
- Perpindahan pada 429, error server, timeout, output tidak valid.
- Validasi output dengan Zod (kelas + confidence + advice).
- Cache hasil per hash gambar (hindari panggilan berulang).
- Resize gambar (512px) sebelum kirim.
- Koreksi opsional disimpan ke scan_feedback untuk active learning.

## 9. API Contracts
- POST /api/classify body { imageBase64 } -> { predicted_class, confidence, advice, source } (Zod validated).
- POST /api/scans body { image_url, predicted_class, confidence, final_class } -> scan + update points.
- PATCH /api/scans/:id body { final_class } -> koreksi + insert scan_feedback.
- GET /api/scans?anon_id= -> riwayat.
- GET/POST/PATCH/DELETE /api/drop-points -> CRUD (admin).

## 10. Rencana Harian (7 hari)
- H1: Init repo (public) + struktur src/ + Next.js 16 + Tailwind 4 + shadcn; Supabase schema + migrations + anonymous auth; README awal.
- H2: AI router (Gemini -> Groq -> fallback) + /api/classify + Zod + rate limit + cache.
- H3: Scan page (kamera/upload) + result card + poin + riwayat.
- H4: Peta drop point (Leaflet) + admin CRUD + /api/drop-points.
- H5: Leaderboard + koreksi opsional + feedback; polish mobile.
- H6: Deploy Vercel (staging->prod), test incognito, README final, .env.example.
- H7: Proposal PDF + video demo cadangan + latihan presentasi (10+5) + Q&A.

## 11. Penilaian (sesuai matriks Web Dev)
- Fungsionalitas 30%: scan auto, CRUD, peta, leaderboard.
- UI/UX 20%: camera capture, result card jelas, mobile-first.
- Kode 20%: modular (features/), typed strict, clean.
- Tema 20%: lingkungan & keberlanjutan.
- Kreativitas 10%: AI router + fallback + active learning.

## 12. Risiko & Mitigasi
- Rate limit free tier -> cache + fallback router.
- Internet juri lemah -> video cadangan; (opsional) fallback rule-based.
- Akurasi -> evaluasi 60 foto (10/kelas); laporkan metrik di proposal.
- Key exposure -> server-side only; .env.example tanpa secret.
- Scope creep -> kunci scope setelah H5; Web Push/cron opsional.

## 13. Deliverables Penjurian
- Repo publik + README lengkap (instalasi, env, cara run, migrasi).
- Live demo (Vercel) + video YouTube cadangan.
- Proposal PDF 6 bagian + metrik model.
- Babak final: presentasi 10 menit + demo + Q&A.
- (Opsional) smoke test + eval script.

## 14. Keputusan
Core: AI router Gemini -> Groq -> fallback (SiagaKU-style) + anonymous auth (no login) + koreksi opsional. Struktur folder mengikuti SiagaKU. Paling realistis untuk 7 hari & skor fungsionalitas.

Plan mode: belum ada kode yang dibuat. Implementasi dimulai setelah user beralih dari Plan mode.
