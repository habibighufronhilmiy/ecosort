# 14 Struktur Kode

## Tree
```
src/
├── app/
│   ├── (site)/
│   │   ├── page.tsx (landing)
│   │   ├── scan/page.tsx
│   │   ├── history/page.tsx
│   │   ├── map/page.tsx
│   │   ├── leaderboard/page.tsx
│   │   ├── admin/drop-points/page.tsx
│   │   └── tentang/page.tsx
│   └── api/
│       ├── classify/route.ts
│       ├── scans/route.ts
│       ├── scans/[id]/route.ts
│       └── drop-points/route.ts
├── components/
│   ├── ui/ (shadcn)
│   ├── layout/
│   ├── map/
│   └── result-card.tsx
├── lib/
│   ├── env.ts
│   ├── db.ts
│   ├── ai/
│   │   ├── router.ts
│   │   ├── gemini.ts
│   │   ├── groq.ts
│   │   ├── fallback.ts
│   │   └── schemas.ts
│   ├── image.ts
│   ├── rate-limit.ts
│   └── geo.ts
└── features/
    ├── scan/
    │   ├── components/
    │   ├── server/
    │   ├── schemas.ts
    │   └── types.ts
    ├── history/
    ├── map/
    ├── leaderboard/
    └── admin/
```

## Dependency rules
1. `app → features → components/lib`. Feature never imports another feature.
2. `app/` thin: route handlers validate (Zod), rate limit, call service, return Response.
3. Components never touch DB/AI directly.
4. No barrel `index.ts`. Import file paths directly.
5. Files kebab-case; components PascalCase. Tests mirror `src/` in `tests/`.