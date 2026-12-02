# 13 Implementation Plan

## Status
- T1–T13 selesai; production live di https://ecosort-taupe.vercel.app.
- Sisa: T14 deliverables (proposal, video, docs final) — owner Radit + Habibi.

## Global constraints
- Next.js 16 App Router, TS strict, Node ≥20.
- Supabase server-only (service role). RLS semua tabel.
- AI model ids dari env. Provider order: gemini-3.5-flash-lite -> gemini-3.5-flash -> fallback.
- No login, no PII.
- API error format standar.
- Tests first untuk logic (Vitest).
- Conventional commits; branch feature dari dev.

## Tasks

### T1 — Project init (H1) [Habibi]
Files: package.json, tsconfig.json, next.config.ts, eslint, prettier, .env.example, src/app/layout.tsx.
Tests: build passes.

### T2 — Supabase schema & RLS (H1) [Habibi]
Files: supabase/migrations/0001_init.sql, src/lib/db.ts.
Tests: migration applies; RLS test.

### T3 — Anonymous auth (H1) [Habibi]
Files: src/lib/auth.ts, src/app/(site)/layout.tsx.
Tests: anon profile created.

### T4 — AI router (H2) [Habibi]
Files: src/lib/ai/router.ts, src/lib/ai/gemini.ts, src/lib/ai/groq.ts, src/lib/ai/fallback.ts, src/lib/ai/schemas.ts.
Tests: router switches on 429/5xx/timeout; fallback works.

### T5 — /api/classify (H2) [Habibi]
Files: src/app/api/classify/route.ts, src/lib/rate-limit.ts, src/lib/image.ts.
Tests: valid/invalid input, rate limit.

### T6 — Scan page & result card (H3) [Rafli]
Files: src/features/scan/components/*, src/app/(site)/scan/page.tsx.
Tests: component render, loading/error states.

### T7 — Points & scans (H3) [Habibi + Rafli]
Files: src/app/api/scans/route.ts, src/app/api/scans/[id]/route.ts, src/features/scan/server/scans.ts.
Tests: points awarded; correction saved.

### T8 — History page (H3) [Rafli]
Files: src/app/(site)/history/page.tsx, src/features/history/*.

### T9 — Drop point map (H4) [Radit + Rafli]
Files: src/features/map/components/DropPointMap.tsx, src/app/(site)/map/page.tsx.

### T10 — Admin drop points (H4) [Habibi + Rafli]
Files: src/app/api/drop-points/route.ts, src/app/(site)/admin/drop-points/page.tsx.

### T11 — Leaderboard (H5) [Radit + Rafli]
Files: src/app/(site)/leaderboard/page.tsx, src/features/leaderboard/*.

### T12 — Koreksi opsional (H5) [Rafli]
Files: update scan result card + PATCH /api/scans/:id + scan_feedback insert.

### T13 — Deploy & smoke (H6) [Habibi]
Files: vercel.json, scripts/smoke.ts.
Tests: smoke production.

### T14 — Docs & deliverables (H7) [Radit + Habibi]
Files: README.md, proposal PDF, video demo, CREDITS.md.
