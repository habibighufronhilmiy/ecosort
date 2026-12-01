# 11 Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Rate limit Gemini/Groq | Demo gagal klasifikasi | Cache hash gambar; fallback router; video cadangan |
| Internet juri lemah | Demo lag | Pre-warm model; fallback rule-based; video cadangan |
| Akurasi model rendah | Skor kreativitas turun | Batasi 4-6 kelas; eval 60 foto (10/kelas); tampilkan confidence |
| Scope creep | Fitur tidak selesai | Kunci scope H5; P2 opsional |
| Key exposure | Keamanan | Server-side only; .env.example tanpa secret |
| RLS salah | Data bocor | Test RLS; review migration |
| Bundle besar (TF.js) | Load lambat | Dynamic import; lazy load |
| Deploy gagal | Tidak ada live demo | Deploy staging H5; test incognito |