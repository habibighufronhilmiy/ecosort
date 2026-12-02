# 03 Arsitektur Sistem

## Komponen
- Browser (Next.js client components): scan UI, peta, leaderboard.
- Server (Next.js route handlers): validasi Zod, rate limit, AI router, Supabase service role.
- Supabase Postgres: profiles, scans, scan_feedback, drop_points.
- AI: Gemini 3.5 Flash Lite -> Gemini 3.5 Flash -> rule-based fallback.
- Peta: Leaflet + OpenStreetMap (client).

## Alur request: Scan
1. Client resize gambar (512px) → base64.
2. POST /api/classify { imageBase64 }.
3. Server validasi Zod + rate limit.
4. Cek cache (hash gambar).
5. AI router: Gemini 3.5 Flash Lite -> (fallback) Gemini 3.5 Flash -> (fallback) rule-based.
6. Validasi output Zod; simpan cache.
7. Return { predicted_class, confidence, advice, source }.
8. Client tampilkan result + poin (POST /api/scans).

## Env variables
- NEXT_PUBLIC_SITE_URL
- SUPABASE_URL
- SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY (server only)
- GEMINI_API_KEY
- GROQ_API_KEY
- (opsional) ALT_AI_* (Vikey)
- IP_SALT
- CRON_SECRET (opsional)
- ADMIN_TOKEN (wajib di production untuk CRUD drop point)

## Keamanan
- Service role hanya server (`import 'server-only'`).
- RLS aktif semua tabel.
- Rate limit per IP di route handler.
- Tidak ada PII; anonymous auth.
